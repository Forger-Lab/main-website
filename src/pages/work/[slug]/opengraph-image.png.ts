import type { APIRoute, GetStaticPaths } from "astro";
import { caseCard } from "@/lib/og";
import { CASES, type Case } from "@/lib/cases";

export const getStaticPaths = (() => CASES.map((item) => ({ params: { slug: item.slug }, props: { item } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ item: Case }> = ({ props }) => caseCard(props.item);
