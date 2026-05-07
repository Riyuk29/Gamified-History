import type { TextStyle } from 'react-native'

/**
 * Maps standard fontWeight values to explicit loaded font families.
 *
 * In Aeterna, we use Cormorant Garamond for body text,
 * Cinzel for UI headers, and Cinzel Decorative for major titles.
 *
 * 300: Cormorant Garamond Light
 * 400: Cormorant Garamond Regular
 * 500: Cormorant Garamond Regular
 * 600: Cormorant Garamond SemiBold
 * 700: Cormorant Garamond Bold
 * 800: Cinzel Black  ← fixed (was incorrectly mapping to 700Bold)
 * 900: Cinzel Decorative Black ← fixed (was incorrectly mapping to 700Bold)
 */
export function weightToFamily(
  weight: TextStyle['fontWeight'],
  italic = false,
): string {
  switch (weight) {
    case '100':
    case '200':
    case '300':
      return italic ? 'CormorantGaramond_300Light_Italic' : 'CormorantGaramond_300Light'
    case 'normal':
    case '400':
    case '500':
      return italic ? 'CormorantGaramond_400Regular_Italic' : 'CormorantGaramond_400Regular'
    case '600':
      return italic ? 'CormorantGaramond_600SemiBold_Italic' : 'CormorantGaramond_600SemiBold'
    case 'bold':
    case '700':
      return italic ? 'CormorantGaramond_700Bold_Italic' : 'CormorantGaramond_700Bold'
    case '800':
      // Cinzel has no italic variant — fall back to upright
      return 'Cinzel_900Black'
    case '900':
      return 'CinzelDecorative_900Black'
    default:
      return italic ? 'CormorantGaramond_400Regular_Italic' : 'CormorantGaramond_400Regular'
  }
}
