import { describe, expect, it } from 'vitest';
import { createChatbotDemoEngine, MAX_MESSAGE_LENGTH } from './engine';

describe('Chatbot de Tarefas local demo engine', () => {
  const fixedNow = () => new Date(2026, 11, 16, 14, 0, 0); // Wed 2026-12-16

  it('creates a complete task in one turn with relative date, score, and SQL trace', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    const res = engine.processMessage('Prova de Cálculo amanhã valendo 15 pontos');

    expect(res.trace.route).toBe('ai_saved');
    expect(res.trace.usedFallback).toBe(false);
    expect(res.tasks).toHaveLength(1);
    expect(res.tasks[0]).toMatchObject({
      user_task_id: 1,
      titulo: 'Prova de Cálculo',
      materia: 'Cálculo',
      tipo: 'prova',
      data_entrega: '2026-12-17',
      nota: 15,
    });
    expect(res.replies).toHaveLength(2);
    expect(res.replies[0]).toBe('Atividade Salva!');
    expect(res.replies[1]).toContain('*ID*: 1');
    expect(res.replies[1]).toContain('*Nota*: 15');
    expect(res.replies[1]).toContain('*Data* de entrega: 17/12');
    expect(res.memory).toHaveLength(0);
  });

  it('uses multi-turn conversational memory when date is missing and clears memory on save', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    const turn1 = engine.processMessage('Trabalho de Banco de Dados');
    expect(turn1.trace.route).toBe('ai_needs_info');
    expect(turn1.tasks).toHaveLength(0);
    expect(turn1.memory).toHaveLength(2);
    expect(turn1.replies[0]).toMatch(/data de entrega/i);
    expect(turn1.trace.steps.some((step) => step.nodeId === 'memory' && step.status === 'warn')).toBe(
      true,
    );

    const turn2 = engine.processMessage('Entrega sexta-feira em grupo de 3');
    expect(turn2.trace.route).toBe('ai_saved');
    expect(turn2.tasks).toHaveLength(1);
    expect(turn2.tasks[0]).toMatchObject({
      titulo: 'Trabalho de Banco de Dados',
      materia: 'Banco de Dados',
      tipo: 'trabalho',
      data_entrega: '2026-12-18',
      observacoes: 'Em grupo de 3',
    });
    expect(turn2.memory).toHaveLength(0);
  });

  it('preserves nota 0 and routes todas/apagar directly to PostgreSQL with dense 1..N reindexing', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    engine.processMessage('Lista de Algoritmos hoje nota 0');
    engine.processMessage('Prova de Redes amanhã valendo 10 pontos');

    const listRes = engine.processMessage('todas');
    expect(listRes.trace.route).toBe('list_all');
    expect(listRes.trace.steps.some((s) => s.nodeId === 'gemini_service')).toBe(false);
    expect(listRes.replies[0]).toContain('*Nota*: 0');
    expect(listRes.replies[0]).toContain('*ID*: 1');
    expect(listRes.replies[0]).toContain('*ID*: 2');

    const delRes = engine.processMessage('apagar 1');
    expect(delRes.trace.route).toBe('delete');
    expect(delRes.tasks).toHaveLength(1);
    expect(delRes.tasks[0].user_task_id).toBe(1);
    expect(delRes.tasks[0].materia).toBe('Redes de Computadores');
    expect(delRes.replies[0]).toContain('IDs restantes foram reorganizados');
  });

  it('blocks /teste on auth_guard, validates commands/invalid delete/max length, and routes fallback on simulated 503', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    const adminRes = engine.processMessage('/teste');
    expect(adminRes.trace.route).toBe('admin_blocked');
    expect(adminRes.trace.steps.some((s) => s.nodeId === 'auth_guard' && s.status === 'blocked')).toBe(
      true,
    );

    const cmdRes = engine.processMessage('comandos');
    expect(cmdRes.trace.route).toBe('commands');
    expect(cmdRes.replies[0]).toContain('*Todas*');

    const badDel = engine.processMessage('apagar abc');
    expect(badDel.trace.route).toBe('delete_invalid');

    const tooLong = engine.processMessage('a'.repeat(MAX_MESSAGE_LENGTH + 1));
    expect(tooLong.trace.route).toBe('too_long');

    engine.setSimulate503(true);
    const fbRes = engine.processMessage('Apresentação de Engenharia de Software amanhã');
    expect(fbRes.trace.route).toBe('ai_fallback_saved');
    expect(fbRes.trace.usedFallback).toBe(true);
    expect(fbRes.trace.steps.some((s) => s.nodeId === 'fallback_model' && s.status === 'done')).toBe(
      true,
    );
  });
});
