import clsx from 'clsx'
import { MODELS } from '../../mocks/models'

/** Cut-out photo of a model. Decorative unless a title is given. */
export function MotoPhoto({ model, title, className }: { model: string; title?: string; className?: string }) {
  return <img src={MODELS[model].photo} alt={title ?? ''} draggable={false} className={clsx('object-contain select-none dark:brightness-110 dark:drop-shadow-[0_0_1px_#ffffff90]', className)} />
}
