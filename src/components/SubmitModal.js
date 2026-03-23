import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/Ionicons';
import {moderateScale, textScale, width} from '../styles/responsiveSize';
import colors from '../styles/colors';
import fontFamily from '../styles/fontFamily';
const SubmitModal = ({
  isVisible = false,
  onPressClose,
  onPressCancel,
  onPressSubmit,
  loading,
  progress = null,
  yes,
  no,
  title,
}) => {
  return (
    <Modal
      isVisible={isVisible}
      hasBackdrop={true}
      backdropOpacity={0.8}
      animationIn="pulse"
      animationOut="fadeOut"
      backdropColor={'rgba(0, 0, 0, 0.3)'}
      //    style={{margin: 0, justifyContent: 'flex-end'}}
      avoidKeyboard>
      <View
        style={{
          ...styles.modalStyle,
          backgroundColor: colors.blackOpacity90,
        }}>
        <TouchableOpacity
          onPress={onPressClose}
          style={{
            position: 'absolute',
            right: 0,
            padding: moderateScale(8),
          }}>
          <Icon
            name="close-circle-outline"
            size={28}
            color={colors.whiteColor}
          />
        </TouchableOpacity>

        <Text
          style={{
            fontFamily: fontFamily.semiBold,
            fontSize: textScale(16),
            color: colors.whiteColor,
            textTransform: 'capitalize',
            textAlign: 'center',
            marginBottom: moderateScale(12),
            marginTop: moderateScale(16),
          }}>
          {title}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-around',
            marginTop: moderateScale(16),
            marginBottom: moderateScale(16),
          }}>
          <TouchableOpacity
            onPress={onPressCancel}
            style={{
              backgroundColor: colors.whiteColor,
              // width: width / 2,
              flex: 1,
              borderRadius: moderateScale(8),
              borderWidth: 1.5,
              blackColor: colors.themeColor,
              padding: moderateScale(14),
              marginHorizontal: moderateScale(12),
            }}>
            <Text
              style={{
                fontFamily: fontFamily.semiBold,
                fontSize: textScale(14),
                color: colors.blackColor,
                textTransform: 'capitalize',
                textAlign: 'center',
              }}>
              {no}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onPressSubmit}
            style={{
              backgroundColor: colors.themeColor,
              // width: width / 2,
              flex: 1,
              borderRadius: moderateScale(8),
              padding: moderateScale(14),
              marginHorizontal: moderateScale(12),
            }}>
            {loading ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <ActivityIndicator size={'small'} color={'white'} />
                {progress !== null && (
                  <Text
                    style={{color: colors.whiteColor, fontSize: textScale(18)}}>
                    {' '}
                    {progress.toFixed(0)} %
                  </Text>
                )}
              </View>
            ) : (
              <Text
                style={{
                  fontFamily: fontFamily.semiBold,
                  fontSize: textScale(14),
                  color: colors.whiteColor,
                  textTransform: 'capitalize',
                  textAlign: 'center',
                }}>
                {yes}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default SubmitModal;

const styles = StyleSheet.create({
  modalStyle: {
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
  },
});
