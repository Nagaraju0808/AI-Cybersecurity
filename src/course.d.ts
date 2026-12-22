declare module 'virtual:course' {
  export interface Day { day: number; week: number; month: number; full: boolean; safety: boolean; learn: string; practise: string | null; result: string }
  export interface Week { week: number; month: number; title: string; first: number; last: number }
  export interface Month { month: number; title: string; first: number; last: number; aim: string }
  export interface Lesson { goal: string; quiz: { q: string; options: string[]; answer: number; why: string }[]; sections: { id: string; title: string; html: string }[] }
  export interface Sunday { week: number; intro: string; parts: { id: string; title: string; minutes: number; html: string }[] }
  const course: { months: Month[]; weeks: Week[]; days: Day[]; sundays: number[] }
  export default course
  export const lessons: Record<number, () => Promise<{ default: Lesson }>>
  export const sundays: Record<number, () => Promise<{ default: Sunday }>>
}
declare module '@fontsource-variable/instrument-sans'
declare module '@fontsource/instrument-serif'
declare module '*.css'
