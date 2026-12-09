import {afterEach,expect,test,vi} from 'vitest'
import {escenaListaParaHeap} from '../../tools/arco-sculta/escena-lista.mjs'
const completa=()=>({ready:true,casasListas:true,lineaDeTiempo:{},arboles:{},hitosSilencioLejos:{},ciudad:{U:{uEpocaA:{value:6},uOlaEpoca:{value:9000}}}})
afterEach(()=>vi.unstubAllGlobals())
test('una época terminada no basta: espera los árboles y luego El Silencio lejano',()=>{
 const lab=completa();lab.arboles=null;lab.hitosSilencioLejos=null;vi.stubGlobal('window',{lab})
 expect(escenaListaParaHeap()).toBe(false)
 lab.arboles={};expect(escenaListaParaHeap()).toBe(false)
 lab.hitosSilencioLejos={};expect(escenaListaParaHeap()).toBe(true)
})
test('también espera los árboles cuando El Silencio termina primero',()=>{
 const lab=completa();lab.arboles=null;vi.stubGlobal('window',{lab})
 expect(escenaListaParaHeap()).toBe(false)
 lab.arboles={};expect(escenaListaParaHeap()).toBe(true)
})
test('no acepta otra época ni la transición todavía en curso',()=>{
 const lab=completa();vi.stubGlobal('window',{lab})
 lab.ciudad.U.uEpocaA.value=5;expect(escenaListaParaHeap()).toBe(false)
 lab.ciudad.U.uEpocaA.value=6;lab.ciudad.U.uOlaEpoca.value=8999;expect(escenaListaParaHeap()).toBe(false)
})
test('no acepta una escena ni casas incompletas',()=>{
 vi.stubGlobal('window',{});expect(escenaListaParaHeap()).toBe(false)
 const lab=completa();window.lab=lab;lab.ready=false;expect(escenaListaParaHeap()).toBe(false)
 lab.ready=true;lab.casasListas=false;expect(escenaListaParaHeap()).toBe(false)
})
