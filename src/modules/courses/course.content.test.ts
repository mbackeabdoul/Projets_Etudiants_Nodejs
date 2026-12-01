import { describe, expect, it, vi } from 'vitest'
import { CourseService } from './course.service.js'

const PROF = { userId: 'p1', role: 'teacher' as const }
const AUTRE_PROF = { userId: 'p2', role: 'teacher' as const }
const ELEVE = { userId: 'e1', role: 'learner' as const }

function uneLecon(id: string, moduleId: string, contenu: string) {
  return {
    id,
    moduleId,
    title: 'Lecon ' + id,
    position: 1,
    toSafeJSON() {
      return { id, module_id: moduleId, title: 'Lecon ' + id, content: contenu, position: 1 }
    },
  }
}

function unModule(id: string, position: number, lessons: any[]) {
  return {
    id,
    position,
    lessons,
    toSafeJSON() {
      return { id, title: 'Module ' + id, position }
    },
  }
}

function monter(
  statutCours: 'draft' | 'published' | 'archived',
  inscription: null | 'pending' | 'approved' | 'rejected',
) {
  const courses = {
    findById: vi.fn().mockResolvedValue({
      id: 'c1',
      teacherId: 'p1',
      status: statutCours,
      toSafeJSON: () => ({ id: 'c1' }),
    }),
    findContent: vi.fn().mockResolvedValue([
      unModule('m1', 1, [uneLecon('l1', 'm1', 'CONTENU_LIBRE')]),
      unModule('m2', 2, [uneLecon('l2', 'm2', 'CONTENU_SECRET')]),
    ]),
  }
  const inscriptions = {
    trouver: vi.fn().mockResolvedValue(inscription ? { id: 'i1', status: inscription } : null),
  }
  return new CourseService(courses as any, inscriptions as any)
}

describe('contenu d un cours selon les droits', () => {
  it('visiteur : apercu du module 1, jamais le contenu du module 2', async () => {
    const r = await monter('published', null).getContent(null, 'c1')
    expect(r.access.level).toBe('preview')
      expect(r.modules[0]?.locked).toBe(false)
    expect(r.modules[1]?.locked).toBe(true)
    expect(JSON.stringify(r)).toContain('CONTENU_LIBRE')
    expect(JSON.stringify(r)).not.toContain('CONTENU_SECRET')
  })

  it('apprenant en attente : meme apercu', async () => {
    const r = await monter('published', 'pending').getContent(ELEVE, 'c1')
    expect(r.access.enrollment_status).toBe('pending')
    expect(JSON.stringify(r)).not.toContain('CONTENU_SECRET')
  })

  it('apprenant refuse : meme apercu', async () => {
    const r = await monter('published', 'rejected').getContent(ELEVE, 'c1')
    expect(JSON.stringify(r)).not.toContain('CONTENU_SECRET')
  })

  it('apprenant accepte : tout le contenu', async () => {
    const r = await monter('published', 'approved').getContent(ELEVE, 'c1')
    expect(r.access.level).toBe('full')
    expect(JSON.stringify(r)).toContain('CONTENU_SECRET')
  })

  it('prof proprietaire sur un brouillon : tout', async () => {
    const r = await monter('draft', null).getContent(PROF, 'c1')
    expect(r.access.level).toBe('full')
  })

  it('autre prof sur un brouillon : 404', async () => {
    await expect(monter('draft', null).getContent(AUTRE_PROF, 'c1')).rejects.toMatchObject({
      status: 404,
    })
  })

  it('visiteur sur un brouillon : 404', async () => {
    await expect(monter('draft', null).getContent(null, 'c1')).rejects.toMatchObject({
      status: 404,
    })
  })

  it('visiteur sur un cours archive : 404', async () => {
    await expect(monter('archived', null).getContent(null, 'c1')).rejects.toMatchObject({
      status: 404,
    })
  })

  it('apprenant sans inscription sur un cours archive : 404', async () => {
    await expect(monter('archived', null).getContent(ELEVE, 'c1')).rejects.toMatchObject({
      status: 404,
    })
  })

  it('apprenant accepte garde l acces a un cours archive', async () => {
    const r = await monter('archived', 'approved').getContent(ELEVE, 'c1')
    expect(r.access.level).toBe('full')
  })

  it('apprenant en attente sur un cours archive : apercu, pas 404', async () => {
    const r = await monter('archived', 'pending').getContent(ELEVE, 'c1')
    expect(r.access.level).toBe('preview')
    expect(JSON.stringify(r)).not.toContain('CONTENU_SECRET')
  })
})