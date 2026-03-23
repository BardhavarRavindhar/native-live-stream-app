import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import HeaderComp from '../../../components/Header';
import {useNavigation} from '@react-navigation/native';
import Icons from 'react-native-vector-icons/Ionicons';
import colors from '../../../styles/colors';
import {
  height,
  moderateScale,
  textScale,
  width,
} from '../../../styles/responsiveSize';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import fontFamily from '../../../styles/fontFamily';
import ModalComp from '../../../components/ModalComp';
import {ButtonComp} from '../../../components/ButtonComp';
import moment from 'moment';
const LiveHome = ({route}) => {
  const {eventTime, scheduleDate} = route.params;
  const navigation = useNavigation();
  const [info, setInfo] = useState(undefined);
  const [timeLeft, setTimeLeft] = useState(null);
  const [userType, setUserType] = useState('royal');
  const [showPassModal, setShowPassModal] = useState(false);
  const userData = useSelector(state => state.auth.userData);

  // console.log('dataVal', eventTime, scheduleDate);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const eventDateTime = moment(scheduleDate).set({
        hour: moment(eventTime, 'h:mm a').hour(),
        minute: moment(eventTime, 'h:mm a').minute(),
        second: 0,
      });

      const now = moment();
      const diff = eventDateTime.diff(now);

      if (diff > 0 && diff <= 3600000) {
        const duration = moment.duration(diff);
        setTimeLeft({
          hours: duration.hours(),
          minutes: duration.minutes(),
          seconds: duration.seconds(),
        });
      } else {
        setTimeLeft(null);
      }
    };

    calculateTimeLeft();

    const interval = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    return () => clearInterval(interval);
  }, [eventTime, scheduleDate]);

  // console.log('timeLeft', timeLeft);

  const onGeterify = async () => {
    try {
      const res = await axiosInstance.get(
        `user/getUserById?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let data = res.data;
        if (data.status) {
          setInfo(data.data);
        }
      }
    } catch (error) {}
  };

  useEffect(() => {
    onGeterify();
  }, []);

  const data = [
    {id: '1', title: 'Item 1'},
    {id: '2', title: 'Item 2'},
    {id: '3', title: 'Item 3'},
    {id: '4', title: 'Item 4'},
    {id: '5', title: 'Item 5'},
    {id: '6', title: 'Item 6'},
  ];

  const numColumns = 2;

  const renderItem = ({item}) => {
    return (
      <TouchableOpacity
        onPress={() => setShowPassModal(true)}
        style={[
          styles.item,
          {
            height:
              userType === 'royal'
                ? moderateScale(110)
                : userType === 'vip'
                ? moderateScale(170)
                : userType === 'basic'
                ? moderateScale(320)
                : moderateScale(110),
          },
        ]}>
        <Icons name="add-circle-outline" size={32} color={colors.themeColor} />
      </TouchableOpacity>
    );
  };

  const getItemsToDisplay = () => {
    switch (userType) {
      case 'royal':
        return 6;
      case 'vip':
        return 4;
      case 'basic':
        return 2;
      default:
        return 6;
    }
  };

  const itemsToDisplay = data.slice(0, getItemsToDisplay());

  const onSendInvite = () => {
    setShowPassModal(false);
  };
  return (
    <WrapperContainer>
      <View style={{flex: 1, backgroundColor: colors.blackColor}}>
        {/* header */}

        <View style={styles.hdrSt}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icons
              name="chevron-back-outline"
              color={colors.themeColor}
              size={26}
            />
          </TouchableOpacity>
          {info !== undefined && (
            <Text style={styles.UsernameSt}>@{info?.username}</Text>
          )}
        </View>

        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            backgroundColor: colors.blackColor,
          }}>
          {timeLeft !== null ? (
            <View
              style={{
                borderWidth: 2,
                borderColor: colors.themeColor,
                padding: moderateScale(24),
                borderRadius: moderateScale(26),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: moderateScale(32),
                }}>
                <View style={{alignItems: 'center'}}>
                  <Text style={styles.clockSt}>{timeLeft?.hours}</Text>
                  <Text style={styles.clockSt}>Hours</Text>
                </View>

                <View style={{alignItems: 'center'}}>
                  <Text style={styles.clockSt}>{timeLeft?.minutes}</Text>
                  <Text style={styles.clockSt}>Minutes</Text>
                </View>
                <View style={{alignItems: 'center'}}>
                  <Text style={styles.clockSt}>{timeLeft?.seconds}</Text>
                  <Text style={styles.clockSt}>Seconds</Text>
                </View>
              </View>
            </View>
          ) : (
            <View //main screen
              style={{
                position: 'absolute',
                bottom: moderateScale(8),
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  borderRadius: moderateScale(8),
                  paddingHorizontal: 12,
                  paddingVertical: 2,
                }}>
                <Icons name="eye-sharp" color={colors.whiteColor} size={20} />
                <Text style={styles.watchingTxt}> 286</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View>
        <FlatList
          data={itemsToDisplay}
          renderItem={renderItem}
          keyExtractor={(item, index) => 'key' + index}
          numColumns={numColumns}
        />
      </View>
      <ModalComp
        key={'2'}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        isVisible={showPassModal}
        hasBackdrop={true}
        backdropOpacity={0.8}
        backdropColor={'rgba(0, 0, 0, 0.8)'}
        // onBackdropPress={() => setShowPassModal(false)}
        style={{margin: 0, justifyContent: 'flex-end'}}
        avoidKeyboard>
        <View
          style={{
            ...styles.modalStyle,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderWidth: 1,
            borderTopLeftRadius: moderateScale(32),
            borderTopRightRadius: moderateScale(32),
            borderColor: colors.whiteColor,
            borderBlockEndColor: colors.blackColor,
          }}>
          <View style={{alignItems: 'center'}}>
            <View
              style={{
                position: 'absolute',
                top: moderateScale(-45),
                alignSelf: 'center',
              }}>
              <Icons
                name="close-circle"
                color={colors.themeColor}
                size={34}
                onPress={() => setShowPassModal(false)}
              />
            </View>
          </View>
          <Text
            style={[
              styles.headingStyle,
              {
                textAlign: 'center',
                padding: moderateScale(12),
              },
            ]}>
            Invite Your Friends
          </Text>

          <ScrollView>
            {[1, 1, 1, 1, 1].map(i => {
              return (
                <View style={styles.ItemStyle}>
                  <Text style={[styles.clockSt, {fontSize: textScale(14)}]}>
                    Bardhavar
                  </Text>
                  <TouchableOpacity
                    style={styles.btnStyleSm}
                    onPress={() => onSendInvite()}
                    activeOpacity={0.7}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                      <Text
                        style={[styles.btnSm, {marginRight: moderateScale(8)}]}>
                        Invite
                      </Text>
                      <Icons
                        name="person-add-sharp"
                        color={colors.whiteColor}
                        size={16}
                        onPress={() => setShowPassModal(false)}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
          <View
            style={{
              paddingHorizontal: moderateScale(32),
              paddingVertical: moderateScale(12),
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: moderateScale(14),
                marginBottom: moderateScale(14),
              }}>
              <View
                style={{
                  width: width / 5,
                  height: 1,
                  backgroundColor: colors.whiteColor,
                }}
              />
              <Text
                style={{
                  color: colors.whiteColor,
                  fontFamily: fontFamily.semiBold,
                  fontSize: textScale(14),
                }}>
                {'  '}
                Or
                {'  '}
              </Text>
              <View
                style={{
                  width: width / 5,
                  height: 1,
                  backgroundColor: colors.whiteColor,
                }}
              />
            </View>
            <ButtonComp title="Add Random Person" height={moderateScale(42)} />
          </View>
        </View>
      </ModalComp>
    </WrapperContainer>
  );
};

export default LiveHome;

const styles = StyleSheet.create({
  UsernameSt: {
    color: colors.whiteColor,
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(12),
  },
  hdrSt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(12),
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  item: {
    backgroundColor: colors.blackColor,
    borderWidth: 1,
    borderColor: colors.themeColor,
    alignItems: 'center',
    justifyContent: 'center',
    width: width / 2,
  },
  text: {
    color: '#000',
  },
  clockSt: {
    color: colors.whiteColor,
    fontSize: textScale(20),
    fontFamily: fontFamily.semiBold,
  },
  watchingTxt: {
    color: colors.whiteColor,
    fontSize: textScale(14),
  },
  ItemStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(24),
    paddingVertical: moderateScale(12),
  },
  modalStyle: {
    // minHeight: moderateScale(480),
    height: moderateScale(550),
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(12),
  },
  headingStyle: {
    color: colors.whiteColor,
    fontSize: textScale(18),
    fontFamily: fontFamily.regular,
  },
  btnStyleSm: {
    backgroundColor: colors.themeColor,
    borderRadius: moderateScale(8),
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  btnSm: {
    color: colors.whiteColor,
    fontSize: textScale(14),
  },
});
