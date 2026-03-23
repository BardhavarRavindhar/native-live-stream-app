import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import ModalComp from './ModalComp';
import {moderateScale, textScale} from '../styles/responsiveSize';
import fontFamily from '../styles/fontFamily';
import colors from '../styles/colors';
import {ButtonComp} from './ButtonComp';

const TicketModalConfirm = ({
  showPassModalConfirm,
  setShowPassModalConfirm,
  onPressOk,
  text,
}) => {
  return (
    <ModalComp
      key={'1'}
      animationIn="fadeIn"
      animationOut="fadeOut"
      isVisible={showPassModalConfirm}
      hasBackdrop={true}
      backdropOpacity={0.8}
      backdropColor={'rgba(0, 0, 0, 0.9)'}
      //    style={{margin: 0, justifyContent: 'flex-end'}}
      avoidKeyboard>
      <View
        style={{
          ...styles.modalStyle1,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderRadius: moderateScale(18),
          margin: moderateScale(14),
        }}>
        <Text
          style={{
            fontFamily: fontFamily.medium,
            fontSize: textScale(14),
            color: colors.whiteColor,
            textTransform: 'capitalize',
            textAlign: 'center',
            marginBottom: moderateScale(12),
            marginTop: moderateScale(12),
          }}>
          {text}
          {/* congratulations your reservation for this upcoming live is secured. */}
        </Text>

        <View
          style={{
            marginHorizontal: moderateScale(18),
          }}>
          <ButtonComp
            title="Ok"
            height={moderateScale(42)}
            onPress={onPressOk}
          />
        </View>
      </View>
    </ModalComp>
  );
};

export default TicketModalConfirm;

const styles = StyleSheet.create({});
