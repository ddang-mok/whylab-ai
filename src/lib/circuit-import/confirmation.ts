import { z } from "zod";
import { topologySchema, inspectTopology, simulateConfirmedTopology, type Topology } from "./model";
export type CircuitComponent = Topology["components"][number];
export type ComponentTerminal = { componentId:string; terminal:"a"|"b"; nodeId:string|null };
export type ElectricalNode = Topology["nodes"][number];
export type WireConnection = Pick<CircuitComponent,"id"|"a"|"b">;
export type SourceConfiguration = NonNullable<CircuitComponent["source"]>;
export type UncertaintyItem = Topology["ambiguities"][number];
export const provenanceStatuses=["ai-inferred","student-confirmed","independently-verified","unknown"] as const;
export interface ExtractionEvidence { path:string; status:typeof provenanceStatuses[number]; original:unknown; current:unknown; }
export interface ProposedCircuitGraph {graph:Topology;fileHash:string;revision:string;origin:"manual"|"vision-candidate";fields:ExtractionEvidence[]}
/** Canonical full content, not a collision-prone short hash or an approval token. */
export function normalizeGraph(input:unknown):Topology {
 const g=topologySchema.parse(input);
 return {...g,nodes:[...g.nodes].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),components:[...g.components].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),ambiguities:[...g.ambiguities].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)};
}
export const graphRevision=(g:unknown)=>JSON.stringify(normalizeGraph(g));
function leaves(value:unknown,path="",out:Record<string,unknown>={}) {
 if(Array.isArray(value))value.forEach((v,i)=>leaves(v,`${path}.${v&&typeof v==="object"&&"id" in v?v.id:i}`,out));
 else if(value!==null&&typeof value==="object")for(const [key,v]of Object.entries(value))leaves(v,path?`${path}.${key}`:key,out);
 else out[path]=value;
 return out;
}
export function fieldEvidence(graph:Topology,candidate:Topology|null,origin:ProposedCircuitGraph["origin"],confirmed=false):ExtractionEvidence[] {
 const current=leaves(normalizeGraph(graph)), original=candidate?leaves(normalizeGraph(candidate)):{};
 return Object.entries(current).map(([path,value])=>({path,current:value,original:original[path]??null,status:value===null||value==="unknown"||value==="uncertain"?"unknown":confirmed?"student-confirmed":origin==="vision-candidate"&&JSON.stringify(original[path])===JSON.stringify(value)?"ai-inferred":"unknown"}));
}
export const confirmedGraphSchema=z.object({version:z.literal(1),graph:topologySchema,fileHash:z.string().regex(/^[a-f0-9]{64}$/),revision:z.string().max(50000),reviewNote:z.string().min(1).max(2000),origin:z.enum(["manual","vision-candidate"])}).strict();
export type ConfirmedCircuitGraph=z.infer<typeof confirmedGraphSchema>;
export function confirmGraph(graph:Topology,fileHash:string,reviewNote:string,origin:ProposedCircuitGraph["origin"]):ConfirmedCircuitGraph {
 return confirmedGraphSchema.parse({version:1,graph:normalizeGraph(graph),fileHash,revision:graphRevision(graph),reviewNote:reviewNote.trim(),origin});
}
export function assertConfirmation(value:unknown):ConfirmedCircuitGraph {
 const c=confirmedGraphSchema.parse(value);
 if(c.revision!==graphRevision(c.graph))throw new Error("STALE_GRAPH_REVISION");
 return c;
}
export function simulateRevision(value:unknown) {
 const c=assertConfirmation(value);
 if(!inspectTopology(c.graph).config)throw new Error("IMPORT_NOT_VALIDATED");
 return simulateConfirmedTopology(c.graph,true);
}
