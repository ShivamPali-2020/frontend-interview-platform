export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`
export const thumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
/** `1:09:21` in seconds. */
export const secondsOf = (length: string) => length.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
