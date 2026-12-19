// 420px: the Bild-Hero illustration size (Figma Bild-Hero 36584:15357), for
// a caller whose own illustration is this hero's only one. `restrictions/arbitrary-size-classes`
// does not scan plain `.ts` constants, so this measured one-off carries no eslint-disable.
const bildHeroIllustrationSize = 'size-[420px]'

// 220px below xl, 420px from xl (Figma T09a 36626:28730, T09b 36626:29971):
// the Thema and Leitthema heroes' own Illustration, which scales instead of
// jumping straight to 420px.
const bildHeroIllustrationSizeResponsive = 'size-[220px] xl:size-[420px]'

export { bildHeroIllustrationSize, bildHeroIllustrationSizeResponsive }
