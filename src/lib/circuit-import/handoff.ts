import { assertConfirmation,confirmedGraphSchema,type ConfirmedCircuitGraph } from "./confirmation";
import { inspectTopology } from "./model";
import { emptyBoard,inspectBoard,stateSchema,type BoardState,type Part } from "../breadboard/model";
import { z } from "zod";
export const HANDOFF_KEY="whylab.circuit-handoff.v1";
export const IMPORT_BOARD_KEY="whylab.import-board.v1";
export const boardProjectSchema=z.object({version:z.literal(1),confirmed:confirmedGraphSchema,board:stateSchema,frequency:z.number().finite()}).strict();
export function suggestedPlacement(confirmed:ConfirmedCircuitGraph):BoardState {
 const c=assertConfirmation(confirmed);
 if(!inspectTopology(c.graph).config)throw new Error("UNSUPPORTED_HANDOFF");
 const s=emptyBoard();
 s.nodes={input:"A.a5",output:"A.a12",ground:"A.BN5"};
 s.parts=([
  ["resistor","A.b5","A.a12"],["capacitor","A.b12","A.BN1"],["generator","A.c5","A.BN2"],["probe-input","A.d5","A.BN3"],["probe-output","A.c12","A.BN4"],
 ] as const).map(([kind,a,b],i):Part=>({id:`16000000-0000-4000-8000-${String(i).padStart(12,"0")}`,kind,a,b,closed:false}));
 // A suggestion is not a fabricated learner explanation or a completed lesson.
 if(inspectBoard(s).length)throw new Error("INVALID_SUGGESTED_PLACEMENT");
 return s;
}
export function readHandoff(raw:string|null) {
 const confirmed=assertConfirmation(JSON.parse(raw??"null"));
 const validation=inspectTopology(confirmed.graph);
 if(!validation.config)throw new Error("UNSUPPORTED_HANDOFF");
 return {confirmed,config:validation.config,board:suggestedPlacement(confirmed)};
}
