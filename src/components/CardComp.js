import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import FastImageComp from './FastImageComp';
import {moderateScale, textScale, width} from '../styles/responsiveSize';
import colors from '../styles/colors';
import {CoverUrl, personUrl} from '../utils/config';
import fontFamily from '../styles/fontFamily';

const CardComp = ({formattedDate, item, isLoading, handlePastLiveCard}) => {
  return (
    <View
      style={{
        padding: moderateScale(5),
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handlePastLiveCard}
        disabled={isLoading}>
        <View>
          <FastImageComp
            url={item?.thumbImage !== undefined ? item?.thumbImage : CoverUrl}
            imageStyle={{
              width: width / 3.4,
              height: moderateScale(150),
              borderRadius: moderateScale(26),
              borderWidth: 1.5,
              borderColor: colors.themeColor,
            }}
          />

          <View
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              left: 0,
              borderBottomLeftRadius: moderateScale(26),
              borderBottomRightRadius: moderateScale(26),
              backgroundColor: colors.blackOpacity50,
              overflow: 'hidden',
              paddingBottom: moderateScale(12),
            }}>
            {formattedDate !== undefined && (
              <Text
                style={[
                  styles.dateStyle,
                  {textAlign: 'left', marginLeft: moderateScale(10)},
                ]}>
                {formattedDate}
              </Text>
            )}
            <View
              style={{
                flexDirection: 'row',
                gap: moderateScale(5),
                alignItems: 'center',
                marginLeft: moderateScale(10),
              }}>
              {isLoading ? (
                <ActivityIndicator size={'small'} color={colors.themeColor} />
              ) : (
                <FastImageComp
                  // url={personUrl}
                  url={
                    item?.user?.profileUrl !== null &&
                    item?.user?.profileUrl !== undefined
                      ? item?.user?.profileUrl
                      : personUrl
                  }
                  imageStyle={{
                    width: moderateScale(26),
                    height: moderateScale(26),
                    borderRadius: moderateScale(13),
                  }}
                />
              )}
              <View style={{flex: 1}}>
                <Text
                  style={[styles.nameStyle, {width: width / 5.5}]}
                  ellipsizeMode="tail"
                  numberOfLines={1}>
                  {item?.user?.name}
                </Text>
                <Text
                  style={styles.placeStyle}
                  ellipsizeMode="tail"
                  numberOfLines={1}>
                  {' '}
                  {item?.category?.name}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default CardComp;

const styles = StyleSheet.create({
  nameStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.semiBold,
    color: colors.lightColor,
    textTransform: 'capitalize',
  },
  placeStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.regular,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
  dateStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
  },
  btnStyle: {
    padding: moderateScale(13),
    flex: 1,
    borderRadius: moderateScale(26),
  },
});
