import {StyleSheet, Text, View} from 'react-native';
import React, {useCallback} from 'react';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import {moderateScale, textScale} from '../../../styles/responsiveSize';
import WrapperContainer from '../../../components/WrapperContainer';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import socketManager from './services/SocketManager';
import {useStream} from './context/StreamContext';

const LiveEnded = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    setPlatformCode,
    setLiveMainRoomName,
    setLiveSubRoomName,
    setRouteData,
    setIsPastCreator,
    setMyId,
    setMyData,
    setParticipantLocalStream,
    setLocalStream,
  } = useStream();
  const onPressGoHome = useCallback(() => {
    socketManager.isConnected();
    socketManager.reconnectSocket();
    setPlatformCode(false);
    setLiveMainRoomName('');
    setLiveSubRoomName('');
    setRouteData({});
    setIsPastCreator(false);
    setMyId(null);
    setMyData({});
    setParticipantLocalStream(null);
    setLocalStream(null);
    socketManager.onChangedEvent(true);
    navigation.navigate('performance');
  }, [
    navigation,
    setIsPastCreator,
    setLiveMainRoomName,
    setLiveSubRoomName,
    setLocalStream,
    setMyData,
    setMyId,
    setParticipantLocalStream,
    setPlatformCode,
    setRouteData,
  ]);
  return (
    <WrapperContainer>
      <View
        style={{
          position: 'absolute',
          top: insets.top + moderateScale(14),
          right: moderateScale(14),
          zIndex: 10,
          // alignSelf: 'center',
        }}>
        <Icon
          name="close-circle"
          color={colors.themeColor}
          size={34}
          onPress={onPressGoHome}
        />
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: colors.blackColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={styles.txtStyle}>The Live Event Has Ended</Text>
        {/* <Text
          style={[
            styles.txtStyle,
            {fontSize: textScale(16), color: colors.whiteColor},
          ]}>
          Thanks For Joining !
        </Text> */}
      </View>
    </WrapperContainer>
  );
};

export default LiveEnded;

const styles = StyleSheet.create({
  txtStyle: {
    fontFamily: fontFamily.semiBold,
    color: colors.themeColor,
    fontSize: textScale(24),
  },
});
