import type { SeriesBrief } from '.'
import { thumbnail } from './youtube.ts'

export const card = ({ title, author, order, setting, roles, seasons }: SeriesBrief) => ({ title, author, order, setting, roles, seasons, picture: thumbnail(seasons[0]!.videos[0]!.id) })
