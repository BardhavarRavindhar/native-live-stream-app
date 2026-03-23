import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState, useEffect, useCallback} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import fontFamily from '../../../styles/fontFamily';
import colors from '../../../styles/colors';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import axiosInstance from '../../../utils/axiosInstance';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Loader from '../../../components/Loader';
import NotFound from '../../../components/NotFound';
import moment from 'moment';
import {showError, showSucess} from '../../../utils/helperFunctions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';
import {userLogin} from '../../../redux/actions/auth';

const NotifScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const bottomTabBarHeight = useBottomTabBarHeight();
  const [loading, setLoading] = useState(false);
  const userData = useSelector(state => state.auth.userData);
  const [history, setHistory] = useState([]);
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    getNotifHistory();
  }, [isFocused]);

  const [refreshing, setRefreshing] = useState(false);

  const updateNotifications = useCallback(
    value => {
      let payload = {
        notification: value ? 'On' : 'Off',
      };
      axiosInstance
        .put(`user/updateNotificationById?userId=${userData.data._id}`, payload)
        .then(resp => {
          if (resp && resp.data) {
            userLogin(resp.data);
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            let errResp = err.response.data;
            console.log('errresp', errResp);
            showError(errResp.message);
          }
        });
    },
    [userData.data._id],
  );

  const toggleSwitch = async () => {
    setIsEnabled(previousState => !previousState);

    if (!isEnabled) {
      // Enable notifications
      updateNotifications(true);
    } else {
      // Disable notifications
      updateNotifications(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getNotifHistory();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const getNotifHistory = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `notification/getNotificationByUser/${userData.data._id}`,
      );
      if (res && res.data) {
        let respp = res.data.data;
        // console.log('respp', respp);

        setHistory(respp);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log('Error', error);
    }
  };

  const onPressDelete = () => {
    setLoading(true);
    axiosInstance
      .delete(`notification/deleteNotificationByUser/${userData?.data?._id}`)
      .then(res => {
        if (res && res.data) {
          setHistory([]);
          getNotifHistory();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
          setLoading(false);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // useEffect(() => {
  //   // Fetch saved notification preference from AsyncStorage
  //   const fetchNotificationPref = async () => {
  //     const notificationPref = await AsyncStorage.getItem(
  //       'notificationsEnabled',
  //     );
  //     setIsEnabled(notificationPref === 'true');
  //   };

  //   fetchNotificationPref();
  // }, []);

  // console.log('isEnabled', isEnabled);

  useEffect(() => {
    if (userData !== undefined) {
      if (userData?.data?.notification === 'On') {
        setIsEnabled(true);
      } else if (userData?.data?.notification === 'Off') {
        setIsEnabled(false);
      } else {
      }
    }
  }, [userData]);

  const renderItem = ({item}) => {
    const date = moment(item.createdAt);
    const formattedDate = date.format('DD MMMM YYYY , h:mm A');
    return (
      <View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: moderateScale(12),
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            <View style={{marginLeft: moderateScale(12)}}>
              <Text style={styles.dateStyle}>{formattedDate}</Text>
              <Text
                style={[styles.textStyle, {marginBottom: moderateScale(6)}]}>
                {item?.title}
              </Text>

              <Text
                style={[
                  styles.textStyle,
                  {
                    fontSize: textScale(12),
                    width: width * 0.65,
                    color: colors.gray5,
                  },
                ]}>
                {item?.message}
              </Text>
            </View>
          </View>
          <View style={{marginRight: moderateScale(12)}}>
            <Icons
              name="notifications-circle-sharp"
              size={34}
              color={colors.whiteColor}
            />
          </View>
        </View>
        <View style={styles.lineStyle} />
      </View>
    );
  };
  return (
    <WrapperContainer>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: moderateScale(12),
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icons
              name="chevron-back-outline"
              color={colors.themeColor}
              size={26}
            />
          </TouchableOpacity>

          <Text
            style={{
              color: colors.whiteColor,
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(20),
              textTransform: 'capitalize',
              marginBottom: moderateScale(5),
            }}>
            Notification History
          </Text>
        </View>
        <TouchableOpacity
          // onPress={() => navigation.navigate('wallethistory')}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <Icon name="history" color={colors.blackColor} size={24} />
        </TouchableOpacity>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <View
          style={{
            marginLeft: moderateScale(12),
            flexDirection: 'row',
            alignItems: 'center',
            padding: moderateScale(4),
            paddingHorizontal: moderateScale(12),
            // backgroundColor: colors.gray2,
            // borderRadius: moderateScale(12),
            // marginRight: moderateScale(12),
          }}>
          <Switch
            trackColor={{false: '#767577', true: colors.whiteColor}}
            thumbColor={isEnabled ? colors.themeColor : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
            onValueChange={toggleSwitch}
            value={isEnabled}
          />
          <Text style={[styles.textStyle, {marginLeft: moderateScale(8)}]}>
            Turn {!isEnabled ? 'ON' : 'OFF'}
          </Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity
            onPress={onPressDelete}
            style={{
              padding: moderateScale(4),
              paddingHorizontal: moderateScale(12),
              backgroundColor: colors.gray2,
              borderRadius: moderateScale(12),
              marginRight: moderateScale(12),
            }}>
            <Text style={[styles.textStyle]}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <Loader />
      ) : (
        <View
          style={{
            marginLeft: moderateScale(8),
            marginTop: moderateScale(12),
            flex: 1,
            marginBottom: bottomTabBarHeight + moderateScale(6),
          }}>
          <FlatList
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            data={history}
            renderItem={renderItem}
            keyExtractor={(item, index) => 'key' + index}
            ListEmptyComponent={<NotFound message={'No New Notification'} />}
          />
        </View>
      )}
    </WrapperContainer>
  );
};

export default NotifScreen;

const styles = StyleSheet.create({
  textStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.medium,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },

  dateStyle: {
    fontSize: textScale(10),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
    marginBottom: moderateScale(6),
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: colors.whiteColor,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
});
