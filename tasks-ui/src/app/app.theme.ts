import { definePreset } from '@primeuix/themes';
import Material from '@primeuix/themes/material';  // presets: aura, material, lara, nora
import {palette} from '@primeng/themes';

export const customPreset = definePreset(Material, {
  options: {
    darkModeSelector: false,
  },
    semantic: {
      primary: {
        50: '{indigo.50}',
        100: '{indigo.100}',
        200: '{indigo.200}',
        300: '{indigo.300}',
        400: '{indigo.400}',
        500: '{indigo.500}',
        600: '{indigo.600}',
        700: '{indigo.700}',
        800: '{indigo.800}',
        900: '{indigo.900}',
        950: '{indigo.950}'
      }
    }
});

export const semantic = {
  primary: palette('{rose}'),
  // primary: {
  //   50: '{indigo.50}',
  //   100: '{indigo.100}',
  //   200: '{indigo.200}',
  //   300: '{indigo.300}',
  //   400: '{indigo.400}',
  //   500: '{indigo.500}',
  //   600: '{indigo.600}',
  //   700: '{indigo.700}',
  //   800: '{indigo.800}',
  //   900: '{indigo.900}',
  //   950: '{indigo.950}'
  // },
  // colorScheme: {
  //   light: {
  //     primary: {
  //       color: '{rose.50}',
  //       inverseColor: '{rose.950}',
  //       hoverColor: '{rose.100}',
  //       activeColor: '{rose.200}'
  //     },
  //     highlight: {
  //       background: 'rgba(250, 250, 250, .16)',
  //       focusBackground: 'rgba(250, 250, 250, .24)',
  //       color: 'rgba(255,255,255,.87)',
  //       focusColor: 'rgba(255,255,255,.87)'
  //     }
  //   },
  //   }
};
