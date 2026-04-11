/**
 * Global type augmentation to fix @expo/vector-icons compatibility with @types/react@18.3+
 *
 * In React 18.3, the `refs` property was removed from the Component base class,
 * but @expo/vector-icons hasn't been updated yet. This shim makes `refs` optional
 * so JSX can still use <Ionicons />, <MaterialIcons />, etc. without compiler errors.
 *
 * @see https://github.com/expo/expo/issues/29011
 */

import 'react';

declare module 'react' {
  interface Component {
    refs?: { [key: string]: React.ReactInstance };
  }
}
