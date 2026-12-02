import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { describe, expect, it } from 'vitest';

import {
  addActivity,
  addSubActivity,
  moveActivity,
  moveSubActivity,
  newProject,
  normalizeProject,
  parseReportDate,
  projectProgress,
  removeActivity,
  renameActivity,
  renameSubActivity,
  setActivityCancelled,
  setActivityStatus,
  setSubActivityCancelled,
  setListItem,
  shiftActivity,
  shiftSubActivity,
  toggleSubActivity,
} from '@/modules/projects/model';
import type { Project } from '@/modules/projects/types';

dayjs.extend(customParseFormat);

function sample(): Project {
  const project = newProject('Teste', dayjs('2026-11-06'));
  return addSubActivity(project, 1, 'Segunda');
}

describe('progress', () => {
  it('follows the checklist and updates the status', () => {
    let project = sample();
    project = toggleSubActivity(project, 1, 0, true);
    expect(project.activities[0].progress).toBe(50);
    expect(project.activities[0].status).toBe('Em andamento');
    project = toggleSubActivity(project, 1, 1, true);
    expect(project.activities[0].status).toBe('Concluído');
    expect(project.percentActual).toBe(100);
    project = toggleSubActivity(toggleSubActivity(project, 1, 0, false), 1, 1, false);
    expect(project.activities[0].status).toBe('Não iniciado');
  });

  it('keeps "Atrasado" while partially done', () => {
    let project = setActivityStatus(sample(), 1, 'Atrasado');
    project = toggleSubActivity(project, 1, 0, true);
    expect(project.activities[0].status).toBe('Atrasado');
  });

  it('averages activities with two decimals', () => {
    const { project } = addActivity(setActivityStatus(sample(), 1, 'Concluído'));
    const third = addActivity(project).project;
    expect(projectProgress(third)).toBe(33.33);
  });

  it('never changes the given project', () => {
    const original = sample();
    const copy = structuredClone(original);
    toggleSubActivity(original, 1, 0, true);
    expect(original).toEqual(copy);
  });
});

describe('activities', () => {
  it('renumbers after removing and moving, and the selection follows the moved activity', () => {
    let project = addActivity(addActivity(sample()).project).project;
    project = removeActivity(project, 1);
    expect(project.activities.map((a) => a.id)).toEqual([1, 2]);
    const moved = moveActivity(project, 2, 1, 2);
    expect(moved.project.activities.map((a) => a.name)).toEqual(['Nova Atividade', 'Nova Atividade']);
    expect(moved.selectedId).toBe(1);
  });

  it('empty text removes sub-activities and list items', () => {
    let project = renameSubActivity(sample(), 1, 0, '   ');
    expect(project.activities[0].subActivities.map((s) => s.name)).toEqual(['Segunda']);
    project = setListItem({ ...project, activities: [{ ...project.activities[0], attentionPoints: ['a', 'b'] }] }, 1, 'attentionPoints', 0, '');
    expect(project.activities[0].attentionPoints).toEqual(['b']);
  });
});

describe('normalizeProject', () => {
  it('fills missing lists and numeric ids of older projects', () => {
    const old = { id: 'p', name: 'x', activities: [{ id: '3', name: 'a', progress: 0, status: 'Não iniciado' }] } as unknown as Project;
    const project = normalizeProject(old);
    expect(project.activities[0].id).toBe(3);
    expect(project.activities[0].subActivities).toEqual([]);
    expect(project.activities[0].actionPlans).toEqual([]);
  });
});

describe('parseReportDate', () => {
  it('reads dd/mm/yyyy, also with spaces around the separators', () => {
    expect(parseReportDate('04/05/2026')?.format('YYYY-MM-DD')).toBe('2026-05-04');
    expect(parseReportDate('04 / 05 / 2026')?.format('YYYY-MM-DD')).toBe('2026-05-04');
  });

  it('returns null for empty or invalid text', () => {
    expect(parseReportDate('')).toBeNull();
    expect(parseReportDate('maio de 2026')).toBeNull();
  });
});

describe('cancel', () => {
  it('leaves a cancelled sub-activity out of the activity progress', () => {
    // "Definição do escopo inicial" concluída, "Segunda" pendente: 50%
    let project = toggleSubActivity(sample(), 1, 0, true);
    expect(project.activities[0].progress).toBe(50);
    project = setSubActivityCancelled(project, 1, 1, true);
    expect(project.activities[0].subActivities[1].cancelled).toBe(true);
    expect(project.activities[0].progress).toBe(100);
    expect(project.activities[0].status).toBe('Concluído');
    project = setSubActivityCancelled(project, 1, 1, false);
    expect(project.activities[0].subActivities[1]).not.toHaveProperty('cancelled');
    expect(project.activities[0].progress).toBe(50);
  });

  it('leaves a cancelled activity out of the project progress', () => {
    let project = setActivityStatus(sample(), 1, 'Concluído');
    project = addActivity(project).project;
    expect(projectProgress(project)).toBe(50);
    project = setActivityCancelled(project, 2, true);
    expect(projectProgress(project)).toBe(100);
    expect(project.percentActual).toBe(100);
    project = setActivityCancelled(project, 2, false);
    expect(projectProgress(project)).toBe(50);
  });
});

describe('shiftActivity / shiftSubActivity', () => {
  it('moves one step and keeps the selection on the same activity', () => {
    let project = addActivity(addActivity(sample()).project).project;
    project = renameActivity(renameActivity(project, 2, 'B'), 3, 'C');
    const moved = shiftActivity(project, 3, -1, 3);
    expect(moved.project.activities.map((a) => a.name)).toEqual([project.activities[0].name, 'C', 'B']);
    expect(moved.project.activities.map((a) => a.id)).toEqual([1, 2, 3]);
    expect(moved.selectedId).toBe(2);
    // nas pontas não muda nada
    expect(shiftActivity(moved.project, 1, -1, null).project.activities).toEqual(moved.project.activities);
    expect(shiftActivity(moved.project, 3, 1, null).project.activities).toEqual(moved.project.activities);
  });

  it('moves a sub-activity up and down', () => {
    let project = addSubActivity(sample(), 1, 'Terceira');
    const names = (p: Project) => p.activities[0].subActivities.map((s) => s.name);
    project = shiftSubActivity(project, 1, 2, -1);
    expect(names(project)).toEqual(['Definição do escopo inicial', 'Terceira', 'Segunda']);
    project = shiftSubActivity(project, 1, 0, 1);
    expect(names(project)).toEqual(['Terceira', 'Definição do escopo inicial', 'Segunda']);
    expect(names(shiftSubActivity(project, 1, 2, 1))).toEqual(names(project));
  });
});

describe('moveSubActivity', () => {
  it('drops the sub-activity onto the position of another', () => {
    let project = addSubActivity(sample(), 1, 'Terceira');
    const names = (p: Project) => p.activities[0].subActivities.map((s) => s.name);
    project = moveSubActivity(project, 1, 2, 0);
    expect(names(project)).toEqual(['Terceira', 'Definição do escopo inicial', 'Segunda']);
    project = moveSubActivity(project, 1, 0, 2);
    expect(names(project)).toEqual(['Definição do escopo inicial', 'Terceira', 'Segunda']);
  });
});
