import type { Lang } from '../types'
import { en, type Dictionary } from './en'
import { es } from './es'
import { pt } from './pt'

export type TKey = keyof Dictionary
export const dictionaries: Record<Lang, Dictionary> = { en, es, pt }
