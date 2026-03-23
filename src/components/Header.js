import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {moderateScale, textScale, width} from '../styles/responsiveSize';
import colors from '../styles/colors';
import fontFamily from '../styles/fontFamily';
import Icons from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
const HeaderComp = ({
  onPress,
  title,
  back,
  save,
  onPressSave,
  onPressSettings,
  onPressMenu,
  settings,
  search,
  onPressAnalytic,
  analytic,
  menu,
}) => {
  const imgUrl = '../assets/images/jamrack.png';
  const navigation = useNavigation();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        // paddingHorizontal: moderateScale(12),
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}>
        {back ? (
          <TouchableOpacity onPress={onPress}>
            <Icons
              name="chevron-back-outline"
              color={colors.themeColor}
              size={26}
            />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => navigation.navigate('performance')}>
            <Image
              source={require(imgUrl)}
              style={{
                width: moderateScale(44),
                height: moderateScale(44),
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        )}
        <Text
          style={{
            color: colors.whiteColor,
            fontFamily: fontFamily.semiBold,
            fontSize: textScale(20),
            textTransform: 'capitalize',
            marginBottom: back ? moderateScale(5) : moderateScale(0),
          }}>
          {title}
        </Text>
      </View>
      {save ? (
        <TouchableOpacity onPress={onPressSave}>
          <Text
            style={{
              color: colors.themeColor,
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(20),
              textTransform: 'capitalize',
              marginRight: 10,
            }}>
            Save
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          {search && (
            <Icons name="search" color={colors.themeColor} size={24} />
          )}
          {analytic && (
            <Icons
              name="podium-outline"
              color={colors.themeColor}
              size={24}
              onPress={onPressAnalytic}
            />
          )}
          {settings && (
            <Icons
              name="settings-outline"
              color={colors.themeColor}
              size={24}
              onPress={onPressSettings}
            />
          )}
          {menu && (
            <Icons
              name="menu"
              color={colors.themeColor}
              size={24}
              onPress={onPressMenu}
            />
          )}
        </View>
      )}
    </View>
  );
};

export default HeaderComp;

const styles = StyleSheet.create({});
