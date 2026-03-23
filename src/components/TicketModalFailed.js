import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import ModalComp from './ModalComp';
import {moderateScale, textScale} from '../styles/responsiveSize';
import fontFamily from '../styles/fontFamily';
import colors from '../styles/colors';
import {ButtonComp} from './ButtonComp';
import {useNavigation} from '@react-navigation/native';

const TicketModalFailed = ({
  showPassModalFailed,
  setShowPassModalFailed,
  text,
}) => {
  const navigation = useNavigation();

  const onPressNavigate = () => {
    setShowPassModalFailed(false);
    navigation.navigate('tabticket');
  };
  return (
    <ModalComp
      key={'1'}
      animationIn="fadeIn"
      animationOut="fadeOut"
      isVisible={showPassModalFailed}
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
        <Text style={styles.txtStyle}>
          {text}
          {/* congratulations your reservation for this upcoming live is secured. */}
        </Text>

        <View
          style={{
            marginHorizontal: moderateScale(18),
          }}>
          <ButtonComp
            title="Buy Ticket"
            height={moderateScale(42)}
            onPress={onPressNavigate}
          />
        </View>
        <TouchableOpacity onPress={() => setShowPassModalFailed(false)}>
          <Text style={styles.txtStyle}>Not Now</Text>
        </TouchableOpacity>
      </View>
    </ModalComp>
  );
};

export default TicketModalFailed;

const styles = StyleSheet.create({
  txtStyle: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    color: colors.whiteColor,
    textTransform: 'capitalize',
    textAlign: 'center',
    marginBottom: moderateScale(12),
    marginTop: moderateScale(12),
  },
});
