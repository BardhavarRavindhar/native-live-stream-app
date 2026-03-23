import React, {useState} from 'react';
import {View, StyleSheet, Text, TouchableOpacity, Animated} from 'react-native';
import {MaterialTopTabBarProps} from '@react-navigation/material-top-tabs';
import fontFamily from '../styles/fontFamily';
import {textScale} from '../styles/responsiveSize';
import colors from '../styles/colors';

const TabsTop = ({state, descriptors, navigation}) => {
  return (
    <View style={{paddingRight: 20, paddingLeft: 20}}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            // flex: 8,
          }}>
          {state.routes.map((route, index) => {
            const {options} = descriptors[route.key];
            const label =
              options.tabBarLabel !== undefined
                ? options.tabBarLabel
                : options.title !== undefined
                ? options.title
                : route.name;

            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
                // setTab(route.name);
              }
            };

            const bg = focus => {
              if (focus) {
                return colors.whiteColor;
              } else {
                return colors.gray1;
              }
            };

            return (
              <TouchableOpacity
                key={index}
                accessibilityRole="button"
                accessibilityState={isFocused ? {selected: true} : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                testID={options.tabBarTestID}
                onPress={onPress}
                style={{
                  // flex: 1,
                  paddingHorizontal: 10,
                  paddingVertical: 7,
                  margin: 8,
                  // borderRadius: 25,
                  borderBottomWidth: isFocused ? 2 : 1,
                  borderColor: bg(isFocused),
                  // marginRight: 10,
                  // marginLeft: 10,
                  // backgroundColor: bg(isFocused),
                }}>
                <Animated.Text
                  style={{
                    color: isFocused ? colors.whiteColor : colors.gray1,
                    textAlign: 'center',
                    fontFamily: fontFamily.semiBold,
                    fontSize: textScale(12),
                  }}>
                  {label}
                </Animated.Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {/* <View
          style={{
            flex: 1,
            alignItems: 'flex-end',
          }}>
          <Svg
            width={24}
            height={24}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round">
            <Path d="M12 20V10M18 20V4M6 20v-4" />
          </Svg>
        </View> */}
      </View>
    </View>
  );
};

export default TabsTop;
