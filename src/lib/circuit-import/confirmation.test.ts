import {it,expect} from 'vitest';
import {normalTopology,faultTopology} from '../../../tests/fixtures/circuit-topologies';
import {confirmGraph,assertConfirmation,fieldEvidence,simulateRevision,graphRevision} from './confirmation';
import {suggestedPlacement,readHandoff} from './handoff';
import {inspectBoard,simulateBoard} from '../breadboard/model';
import {inspectTopology} from './model';
const hash='a'.repeat(64);
it('binds approval to exact normalized content and invalidates a changed value or connection',()=>{
 const g=normalTopology(),c=confirmGraph(g,hash,'Reviewed original nodes and values','manual');
 expect(assertConfirmation(c).revision).toBe(graphRevision(g));
 c.graph.components[0].valueSI=2200;expect(()=>assertConfirmation(c)).toThrow('STALE_GRAPH_REVISION');
 expect(()=>simulateRevision(c)).toThrow();
 expect(()=>confirmGraph(g,'invalid','review','manual')).toThrow();
});
it('suggests an electrically equivalent editable board and transfers nondefault physical values without changing lesson defaults',()=>{
 const g=normalTopology();g.components[0].valueSI=2200;g.components[1].valueSI=2e-6;g.components[2].source!.vpp=1.2;
 const c=confirmGraph(g,hash,'reviewed','manual'),board=suggestedPlacement(c);
 expect(inspectBoard(board)).toEqual([]);expect(board.explanation).toBe('');expect(board.step).toBe(0);
 board.explanation='Authored placement reasoning';const config=inspectTopology(g).config!;
 expect(simulateBoard(board,100,config).outputVpp).toBeCloseTo(simulateRevision(c).acquisition.outputMetrics.vpp,12);
 expect(simulateBoard(board,100).outputVpp).toBeCloseTo(1.6934660319296606,12);
 expect(readHandoff(JSON.stringify(c)).config.resistance).toBe(2200);
 const fault=confirmGraph(faultTopology(),hash,'W1 present','manual');expect(()=>suggestedPlacement(fault)).toThrow();
});
it('keeps field identity across array changes and never upgrades inferred values to independently verified facts',()=>{
 const g=normalTopology(),before=structuredClone(g);g.components=g.components.filter(c=>c.id!=='C1');
 const e=fieldEvidence(g,before,'vision-candidate');
 expect(e.find(v=>v.path==='components.R1.valueSI')?.original).toBe(1000);
 expect(e.find(v=>v.path==='components.R1.valueSI')?.status).toBe('ai-inferred');
 expect(fieldEvidence(before,before,'vision-candidate',true).find(v=>v.path==='components.R1.valueSI')?.status).toBe('student-confirmed');
 expect(e.some(v=>v.status==='independently-verified')).toBe(false);
});
