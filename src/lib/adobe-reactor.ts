import { env } from "@/config/env";
import type {
  AdobeProperty,
  AdobeLibrary,
  AdobeRule,
  RuleComponent,
  RuleDetail,
} from "./types";

interface ReactorApiResponse<T> {
  data: T[];
  meta?: {
    pagination?: {
      current_page: number;
      total_pages: number;
      total_count: number;
    };
  };
}

interface ReactorApiSingleResponse<T> {
  data: T;
}

function getHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${env.adobeReactor.accessToken}`,
    "x-api-key": env.adobeReactor.clientId,
    "x-gw-ims-org-id": env.adobeReactor.orgId,
    Accept: "application/vnd.api+json;revision=1",
    "Content-Type": "application/vnd.api+json",
  };
}

async function reactorFetch<T>(path: string): Promise<T> {
  const url = `${env.adobeReactor.baseUrl}${path}`;
  const response = await fetch(url, { headers: getHeaders() });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Reactor API error ${response.status}: ${errorBody}`
    );
  }

  return response.json() as Promise<T>;
}

export async function getProperties(): Promise<AdobeProperty[]> {
  const res = await reactorFetch<
    ReactorApiResponse<{
      id: string;
      attributes: {
        name: string;
        platform: string;
        enabled: boolean;
      };
      relationships: {
        company: { data: { id: string } };
      };
    }>
  >("/companies/${env.adobeReactor.orgId}/properties?page[size]=100");

  return res.data.map((p) => ({
    id: p.id,
    name: p.attributes.name,
    platform: p.attributes.platform,
    enabled: p.attributes.enabled,
    companyId: p.relationships.company.data.id,
  }));
}

export async function searchProperties(
  companyId: string,
  query?: string
): Promise<AdobeProperty[]> {
  const filterParam = query
    ? `&filter[name]=CONTAINS ${encodeURIComponent(query)}`
    : "";
  const res = await reactorFetch<
    ReactorApiResponse<{
      id: string;
      attributes: {
        name: string;
        platform: string;
        enabled: boolean;
      };
      relationships: {
        company: { data: { id: string } };
      };
    }>
  >(
    `/companies/${companyId}/properties?page[size]=100${filterParam}`
  );

  return res.data.map((p) => ({
    id: p.id,
    name: p.attributes.name,
    platform: p.attributes.platform,
    enabled: p.attributes.enabled,
    companyId: p.relationships.company.data.id,
  }));
}

export async function getCompanies(): Promise<
  Array<{ id: string; name: string }>
> {
  const res = await reactorFetch<
    ReactorApiResponse<{
      id: string;
      attributes: { name: string };
    }>
  >("/companies");

  return res.data.map((c) => ({
    id: c.id,
    name: c.attributes.name,
  }));
}

export async function getLibraries(
  propertyId: string
): Promise<AdobeLibrary[]> {
  const res = await reactorFetch<
    ReactorApiResponse<{
      id: string;
      attributes: {
        name: string;
        state: string;
        build_required: boolean;
        created_at: string;
        updated_at: string;
      };
    }>
  >(
    `/properties/${propertyId}/libraries?page[size]=100&sort=-updated_at`
  );

  return res.data.map((l) => ({
    id: l.id,
    name: l.attributes.name,
    state: l.attributes.state,
    buildRequired: l.attributes.build_required,
    createdAt: l.attributes.created_at,
    updatedAt: l.attributes.updated_at,
  }));
}

export async function getRulesInLibrary(
  libraryId: string
): Promise<AdobeRule[]> {
  const res = await reactorFetch<
    ReactorApiResponse<{
      id: string;
      attributes: {
        name: string;
        published: boolean;
        enabled: boolean;
        revision_number: number;
        created_at: string;
        updated_at: string;
      };
    }>
  >(`/libraries/${libraryId}/rules?page[size]=200`);

  return res.data.map((r) => ({
    id: r.id,
    name: r.attributes.name,
    published: r.attributes.published,
    enabled: r.attributes.enabled,
    revisionNumber: r.attributes.revision_number,
    createdAt: r.attributes.created_at,
    updatedAt: r.attributes.updated_at,
  }));
}

function mapComponents(
  components: Array<{
    id: string;
    attributes: {
      name: string;
      negate: boolean;
      rule_order: number;
      settings: string;
      delegate_descriptor_id: string;
    };
  }>,
  delegateFilter: string
): RuleComponent[] {
  return components
    .filter((c) =>
      c.attributes.delegate_descriptor_id.includes(delegateFilter)
    )
    .map((c) => {
      let settings: Record<string, unknown> = {};
      try {
        settings = JSON.parse(c.attributes.settings || "{}");
      } catch {
        settings = {};
      }
      return {
        name: c.attributes.name,
        negate: c.attributes.negate,
        rule_order: c.attributes.rule_order,
        settings,
      };
    });
}

export async function getRuleDetails(
  ruleId: string
): Promise<RuleDetail> {
  const ruleRes = await reactorFetch<
    ReactorApiSingleResponse<{
      id: string;
      attributes: {
        name: string;
        published: boolean;
      };
    }>
  >(`/rules/${ruleId}`);

  const componentsRes = await reactorFetch<
    ReactorApiResponse<{
      id: string;
      attributes: {
        name: string;
        negate: boolean;
        rule_order: number;
        settings: string;
        delegate_descriptor_id: string;
      };
    }>
  >(`/rules/${ruleId}/rule_components?page[size]=200`);

  const allComponents = componentsRes.data;

  return {
    ruleId: ruleRes.data.id,
    ruleName: ruleRes.data.attributes.name,
    published: ruleRes.data.attributes.published,
    eventList: mapComponents(allComponents, "::events::"),
    conditionList: mapComponents(allComponents, "::conditions::"),
    customCodeList: mapComponents(allComponents, "::actions::custom-code"),
    actionList: mapComponents(allComponents, "::actions::").filter(
      (c) => !c.name.toLowerCase().includes("custom code")
    ),
  };
}
