declare module 'react-native-vector-icons/Ionicons' {
  import React from 'react';
  import { TextProps, StyleProp, TextStyle } from 'react-native';
  export interface IconProps extends TextProps {
    name: string;
    size?: number;
    color?: string;
    style?: StyleProp<TextStyle>;
  }
  const Icon: React.ComponentType<IconProps>;
  export default Icon;
}

declare module 'react-native-vector-icons/MaterialIcons' {
  import React from 'react';
  import { TextProps, StyleProp, TextStyle } from 'react-native';
  export interface IconProps extends TextProps {
    name: string;
    size?: number;
    color?: string;
    style?: StyleProp<TextStyle>;
  }
  const Icon: React.ComponentType<IconProps>;
  export default Icon;
}

declare module 'react-native-vector-icons/Feather' {
  import React from 'react';
  import { TextProps, StyleProp, TextStyle } from 'react-native';
  export interface IconProps extends TextProps {
    name: string;
    size?: number;
    color?: string;
    style?: StyleProp<TextStyle>;
  }
  const Icon: React.ComponentType<IconProps>;
  export default Icon;
}
