import type { Article, EvidenceGrade } from '../data/types'

const GRADE_RANK: Record<EvidenceGrade, number> = { A: 4, B: 3, C: 2, D: 1 }

export function lowestSectionGrade(article: Pick<Article, 'body'>): EvidenceGrade | null {
  const grades = article.body.flatMap((block) => (block.type === 'grade' ? [block.grade] : []))
  if (grades.length === 0) return null
  return grades.reduce((lowest, grade) => (GRADE_RANK[grade] < GRADE_RANK[lowest] ? grade : lowest))
}

export function overallGradeExceedsSection(article: Pick<Article, 'grade' | 'body'>): boolean {
  const lowest = lowestSectionGrade(article)
  return lowest !== null && GRADE_RANK[article.grade] > GRADE_RANK[lowest]
}
