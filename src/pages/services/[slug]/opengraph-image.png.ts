import type { APIRoute, GetStaticPaths } from "astro";
import { serviceCard } from "@/lib/og";
import { SERVICES, type Service } from "@/lib/services";

export const getStaticPaths = (() => SERVICES.map((item) => ({ params: { slug: item.slug }, props: { item } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ item: Service }> = ({ props }) => serviceCard(props.item);
