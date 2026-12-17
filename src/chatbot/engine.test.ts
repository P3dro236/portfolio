import { describe, expect, it } from 'vitest';
import {
  createChatbotDemoEngine,
  MAX_MEMORY_TURNS,
  MAX_MESSAGE_LENGTH,
  MEMORY_TTL_MS,
} from './engine';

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

  it('uses multi-turn conversational memory when date or subject is missing and clears memory on save', () => {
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

    // Missing subject on turn 1 -> asks for subject, then accepts bare subject in follow-up
    const subjTurn1 = engine.processMessage('Prova amanhã');
    expect(subjTurn1.trace.route).toBe('ai_needs_info');
    expect(subjTurn1.replies[0]).toMatch(/matéria/i);

    const subjTurn2 = engine.processMessage('Química');
    expect(subjTurn2.trace.route).toBe('ai_saved');
    expect(subjTurn2.tasks[1]).toMatchObject({
      titulo: 'Prova de Química',
      materia: 'Química',
      data_entrega: '2026-12-17',
    });
  });

  it('rejects out-of-scope casual messages, missing both fields, and weekday follow-ups as subject', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    const casual = engine.processMessage('Oi tudo bem');
    expect(casual.trace.route).toBe('ai_needs_info');
    expect(casual.replies[0]).toMatch(/organizo atividades da faculdade/i);
    expect(casual.tasks).toHaveLength(0);

    engine.reset();
    const onlyType = engine.processMessage('Prova');
    expect(onlyType.trace.route).toBe('ai_needs_info');
    expect(onlyType.replies[0]).toMatch(/matéria e a data/i);

    // 3-turn conversation with subject outside KNOWN_SUBJECTS: "Prova" -> "Química" -> "amanhã"
    engine.reset();
    const threeTurn1 = engine.processMessage('Prova');
    expect(threeTurn1.trace.route).toBe('ai_needs_info');
    const threeTurn2 = engine.processMessage('Química');
    expect(threeTurn2.trace.route).toBe('ai_needs_info');
    expect(threeTurn2.replies[0]).toMatch(/data de entrega/i);
    const threeTurn3 = engine.processMessage('amanhã');
    expect(threeTurn3.trace.route).toBe('ai_saved');
    expect(threeTurn3.tasks[0]).toMatchObject({
      titulo: 'Prova de Química',
      materia: 'Química',
      data_entrega: '2026-12-17',
    });

    // Follow-up sending only weekday must NOT treat "Sexta-Feira" as subject
    engine.reset();
    engine.processMessage('Prova');
    const weekdayOnly = engine.processMessage('sexta-feira');
    expect(weekdayOnly.trace.route).toBe('ai_needs_info');
    expect(weekdayOnly.replies[0]).toMatch(/matéria/i);
    expect(weekdayOnly.trace.aiResponse?.materia).toBeNull();
  });

  it('handles temporal prepositions, specific types before generic entrega, and explicit/invalid dates', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    const prep = engine.processMessage('Trabalho de Química para sexta-feira');
    expect(prep.trace.route).toBe('ai_saved');
    expect(prep.tasks[0]).toMatchObject({
      titulo: 'Trabalho de Química',
      materia: 'Química',
      data_entrega: '2026-12-18',
    });

    const specificType = engine.processMessage('Entrega do resumo de Física 20/12/2026');
    expect(specificType.trace.route).toBe('ai_saved');
    expect(specificType.tasks[1]).toMatchObject({
      tipo: 'leitura',
      materia: 'Física',
      data_entrega: '2026-12-20',
    });

    // Short date earlier than Dec 16 rolls over to next year (2027-01-10)
    const rollover = engine.processMessage('Seminário de Redes dia 10/01');
    expect(rollover.trace.route).toBe('ai_saved');
    expect(rollover.tasks[2]).toMatchObject({
      tipo: 'apresentacao',
      data_entrega: '2027-01-10',
    });

    // Invalid calendar date (31/02/2026) must not be accepted as valid date
    const invalidDate = engine.processMessage('Prova de Cálculo 31/02/2026');
    expect(invalidDate.trace.route).toBe('ai_needs_info');
    expect(invalidDate.replies[0]).toMatch(/data de entrega/i);
  });

  it('preserves nota 0, routes todas/apagar directly to PostgreSQL with dense 1..N reindexing, and handles missing/last delete', () => {
    const engine = createChatbotDemoEngine({ now: fixedNow, seedInitialTasks: false });

    engine.processMessage('Lista de Algoritmos hoje nota 0');
    engine.processMessage('Prova de Redes amanhã valendo 10 pontos');

    const listRes = engine.processMessage('todas');
    expect(listRes.trace.route).toBe('list_all');
    expect(listRes.trace.steps.some((s) => s.nodeId === 'gemini_service')).toBe(false);
    expect(listRes.replies[0]).toContain('*Nota*: 0');
    expect(listRes.replies[0]).toContain('*ID*: 1');
    expect(listRes.replies[0]).toContain('*ID*: 2');

    const missingDel = engine.processMessage('apagar 99');
    expect(missingDel.trace.route).toBe('delete');
    expect(missingDel.replies[0]).toContain('Não encontrei nenhuma atividade com o ID 99');

    const delRes = engine.processMessage('apagar 1');
    expect(delRes.trace.route).toBe('delete');
    expect(delRes.tasks).toHaveLength(1);
    expect(delRes.tasks[0].user_task_id).toBe(1);
    expect(delRes.tasks[0].materia).toBe('Redes de Computadores');
    expect(delRes.replies[0]).toContain('IDs restantes foram reorganizados');

    const delLast = engine.processMessage('apagar 1');
    expect(delLast.tasks).toHaveLength(0);
    expect(delLast.replies[0]).toBe('Atividade #1 apagada com sucesso!');
  });

  it('enforces memory TTL (15m) and 6-turn cap, blocks /teste, and routes fallback on simulated 503', () => {
    let clockMs = new Date(2026, 11, 16, 14, 0, 0).getTime();
    const engine = createChatbotDemoEngine({
      now: () => new Date(clockMs),
      seedInitialTasks: false,
    });

    // Accumulate > 6 turns and verify FIFO cap
    for (let i = 0; i < 5; i += 1) {
      engine.processMessage('Oi tudo bem');
    }
    expect(engine.getMemory().length).toBe(MAX_MEMORY_TURNS);

    // Advance past 15-minute TTL -> memory expires
    clockMs += MEMORY_TTL_MS + 1000;
    expect(engine.getMemory()).toHaveLength(0);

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

  it('supports full English workflow: extraction, multi-turn memory, commands, all, delete, and /test guard', () => {
    const engine = createChatbotDemoEngine({
      now: fixedNow,
      seedInitialTasks: true,
      locale: 'en',
    });

    // Seeded task is localized in English
    expect(engine.getTasks()[0].titulo).toBe('Software Engineering Summary');

    // Single-turn English extraction
    const saved = engine.processMessage('Calculus exam tomorrow worth 15 points');
    expect(saved.trace.route).toBe('ai_saved');
    expect(saved.replies[0]).toBe('Task Saved!');
    expect(saved.replies[1]).toContain('*Title*: Calculus Exam');
    expect(saved.replies[1]).toContain('*Course*: Calculus');
    expect(saved.replies[1]).toContain('*Points*: 15');
    expect(saved.replies[1]).toContain('*Due date*: Dec 17');

    // Multi-turn English memory
    const turn1 = engine.processMessage('Databases assignment');
    expect(turn1.trace.route).toBe('ai_needs_info');
    expect(turn1.replies[0]).toMatch(/When is "Databases Assignment" due/i);

    const turn2 = engine.processMessage('Due Friday in a group of 3');
    expect(turn2.trace.route).toBe('ai_saved');
    expect(turn2.tasks[2]).toMatchObject({
      titulo: 'Databases Assignment',
      materia: 'Databases',
      data_entrega: '2026-12-18',
      observacoes: 'In a group of 3',
    });

    // English direct commands
    const allRes = engine.processMessage('all');
    expect(allRes.trace.route).toBe('list_all');
    expect(allRes.replies[0]).toContain('*ID*: 1');
    expect(allRes.replies[0]).toContain('*ID*: 3');

    const cmdRes = engine.processMessage('commands');
    expect(cmdRes.trace.route).toBe('commands');
    expect(cmdRes.replies[0]).toContain('*All*');
    expect(cmdRes.replies[0]).toContain('*Delete*');

    const delRes = engine.processMessage('delete 1');
    expect(delRes.trace.route).toBe('delete');
    expect(delRes.replies[0]).toContain('Task #1 deleted!');
    expect(delRes.tasks).toHaveLength(2);

    const guardRes = engine.processMessage('/test');
    expect(guardRes.trace.route).toBe('admin_blocked');
    expect(guardRes.replies[0]).toContain('restricted to the authorized administrator');

    // English subject extraction edge cases: "on <Month> <Day>" & conversational leading phrases
    const monthPrep = engine.processMessage('Exam of Chemistry on Dec 20');
    expect(monthPrep.trace.route).toBe('ai_saved');
    expect(monthPrep.tasks[monthPrep.tasks.length - 1]).toMatchObject({
      titulo: 'Chemistry Exam',
      materia: 'Chemistry',
      data_entrega: '2026-12-20',
    });

    const conversational = engine.processMessage('I have a Chemistry exam tomorrow');
    expect(conversational.trace.route).toBe('ai_saved');
    expect(conversational.tasks[conversational.tasks.length - 1]).toMatchObject({
      titulo: 'Chemistry Exam',
      materia: 'Chemistry',
      data_entrega: '2026-12-17',
    });
  });
});
