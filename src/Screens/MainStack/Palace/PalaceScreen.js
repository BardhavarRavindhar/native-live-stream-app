import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Button,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import momentTz from 'moment-timezone';
import {
  height,
  moderateScale,
  moderateScaleVertical,
  textScale,
  width,
} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import colors from '../../../styles/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import fontFamily from '../../../styles/fontFamily';
import FastImageComp from '../../../components/FastImageComp';
import {CoverUrl, musicUrl, personUrl} from '../../../utils/config';
import Verified from '../../../assets/svgs/verified.svg';
import Plus from '../../../assets/svgs/plus.svg';
import PlusProfile from '../../../assets/svgs/plusProfile.svg';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import HeaderComp from '../../../components/Header';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import moment from 'moment';
import ModalComp from '../../../components/ModalComp';
import NotFound from '../../../components/NotFound';
import {useStream} from '../LiveStreaming/context/StreamContext';
import socketManager from '../LiveStreaming/services/SocketManager';
import webRTCManagerLive from '../LiveStreaming/services/WebRTCManagerLive';
import {showError} from '../../../utils/helperFunctions';

const PalaceScreen = () => {
  const navigation = useNavigation();
  const [userName, setUserName] = React.useState('');
  const {setLocalStream, setMyData, setIsPastCreator} = useStream();
  const userData = useSelector(state => state.auth.userData);
  const [lives, setUpcomingLives] = useState([]);
  const [pasts, setPastsLives] = useState([]);
  const isFocused = useIsFocused();
  const [count, setCount] = useState(null);
  const [info, setInfo] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [loadingPast, setLoadingPast] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [loadingmore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [loadingmorepast, setLoadingMorepast] = useState(false);
  const [pagePast, setPagePast] = useState(1);
  const [hasMorepast, setHasMorepast] = useState(true);

  const getFollowersCount = async () => {
    try {
      const res = await axiosInstance.get(
        `/user/getTotalFollowersAndFollowingCount?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let respp = res.data.data;
        setCount(respp);
        //   console.log('res', respp);
      }
    } catch (error) {}
  };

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

  const fetchUpcomingEvents = useCallback(
    async nopage => {
      try {
        const res = await axiosInstance.get(
          `content/upcomingEvents?userId=${userData.data._id}&limit=10&page=${nopage}&type=Personal`,
        );
        if (res && res.data) {
          if (nopage === 1) {
            setUpcomingLives(res.data.data.result);
          } else {
            setUpcomingLives(prevLives => [
              ...prevLives,
              ...res.data.data.result,
            ]);
          }
          setHasMore(res.data.data.result.length === 10);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    },
    [userData],
  );

  const fetchPastEvents = useCallback(
    async nopage => {
      try {
        const res = await axiosInstance.get(
          `content/PastEvents?userId=${userData.data._id}&limit=10&page=${nopage}&type=Personal`,
        );
        if (res && res.data) {
          // console.log('resp', res.data.data.result);
          if (nopage === 1) {
            setPastsLives(res.data.data.result);
          } else {
            setPastsLives(prevLives => [...prevLives, ...res.data.data.result]);
          }
          setHasMorepast(res.data.data.result.length === 10);
        }
      } catch (error) {
      } finally {
        setLoadingPast(false);
      }
    },
    [userData],
  );

  useEffect(() => {
    setLoading(true);
    setLoadingPast(true);
    setLoadingMore(false);
    setHasMorepast(false);
    setUpcomingLives([]);
    setPastsLives([]);
    fetchUpcomingEvents(1);
    fetchPastEvents(1);
    getFollowersCount();
    onGeterify();
  }, [isFocused]);

  const handleLoadMore = () => {
    setLoadingMore(true);
    if (hasMore && !loading) {
      setPage(prevPage => prevPage + 1);
      fetchUpcomingEvents(page + 1);
    } else {
      setLoadingMore(false);
    }
  };

  const handleLoadMorePast = () => {
    setLoadingMorepast(true);
    if (hasMorepast && !loadingPast) {
      setPagePast(prevPage => prevPage + 1);
      fetchPastEvents(pagePast + 1);
    } else {
      setLoadingMorepast(false);
    }
  };

  // const isEventWithinOneHour = (eventTime, scheduleDate) => {
  //   const eventDateTime = moment(scheduleDate).set({
  //     hour: moment(eventTime, 'h:mm a').hour(),
  //     minute: moment(eventTime, 'h:mm a').minute(),
  //     second: 0,
  //   });

  //   const now = moment();
  //   const diff = eventDateTime.diff(now);

  //   return diff > 0 && diff <= 3600000;
  // };

  const renderItemUpcoming = ({item, index}) => {
    // const date = moment(item.scheduleDate);
    const utcDateTime = momentTz.utc(item?.completeTime);
    const localTimeZone = momentTz.tz.guess();
    const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
    const localDate = convertedLocalTime.format('DD/MM/YYYY');
    const showDate = convertedLocalTime.format('DD/MMM/YYYY');
    const localTime = convertedLocalTime.format('h:mm A');

    // const formattedDate = date.format('DD MMM YYYY');

    const onPressGOLive = async contentVal => {
      //  console.log('contentVal', contentVal._id);

      setMyData({
        id: contentVal?._id,
        eventTime: contentVal?.eventTime,
        scheduleDate: contentVal?.scheduleDate,
        mainRoom: contentVal?.mainRoom,
        localDate: localDate,
        localTime: localTime,
      });
      // const isWithinOneHour = isEventWithinOneHour(
      //   contentVal?.eventTime,
      //   contentVal?.scheduleDate,
      // );

      // const mainRoom = 'main-room';
      const stream = await webRTCManagerLive.startLocalStream();
      setLocalStream(stream);

      // navigation.navigate('goLive');

      if (socketManager.isConnected()) {
        if (
          contentVal?.mainRoom &&
          contentVal?.createrId !== socketManager.socket.id
        ) {
          console.log('createMainRoomif');

          socketManager.createMainRoom(
            contentVal?.mainRoom,
            userData?.data?._id,
            false,
          );
        }
      } else if (!socketManager.isConnected()) {
        socketManager.reconnectSocket();
        if (
          contentVal?.mainRoom &&
          contentVal?.createrId !== socketManager.socket.id
        ) {
          console.log('createMainRoomrlif');
          socketManager.createMainRoom(
            contentVal?.mainRoom,
            userData?.data?._id,
            false,
          );
        }
      }
      navigation.navigate('goLive');
    };

    return (
      <TouchableOpacity
        onPress={() => onPressGOLive(item)}
        activeOpacity={0.8}
        style={{paddingHorizontal: 5, alignItems: 'center'}}>
        <FastImageComp
          url={item?.thumbImage !== undefined ? item?.thumbImage : CoverUrl}
          imageStyle={{
            width: moderateScale(105),
            height: moderateScale(105),
            borderRadius: moderateScale(8),
            borderWidth: 1,
            borderColor: colors.themeColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: colors.blackOpacity50,
            overflow: 'hidden',
          }}>
          <Text
            style={[
              styles.dateStyle,
              {
                marginLeft: moderateScale(12),
              },
            ]}>
            {showDate}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    socketManager.alreadyCreateMainRoom(HandlealreadyCreatedRoom);

    return () => {
      socketManager.socket.off(
        'already-in-main-room',
        HandlealreadyCreatedRoom,
      );
    };
  }, [HandlealreadyCreatedRoom]);

  const HandlealreadyCreatedRoom = useCallback(
    data => {
      navigation.navigate('goLive');
    },
    [navigation],
  );

  const onPressPastLives = useCallback(
    async data => {
      console.log('handlePastLiveCard', data);
      setIsPastCreator(true);

      if (data?.videoStatus !== 'Complete') {
        showError('Video Uploading in background , Please Wait !');
      } else {
        const result = await axiosInstance.get(
          `content/getAllVideoUrl?contentId=${data?._id}`,
        );

        if (result && result.status) {
          const urls = result?.data?.data?.url;
          console.log('result', urls);
          navigation.navigate('creatorPastLive', {data: urls});
        }
      }
    },
    [navigation, setIsPastCreator],
  );
  const renderItemPast = ({item, index}) => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onPressPastLives(item)}
        style={{paddingHorizontal: 5, alignItems: 'center'}}>
        <FastImageComp
          url={item?.thumbImage !== undefined ? item?.thumbImage : CoverUrl}
          imageStyle={{
            width: moderateScale(105),
            height: moderateScale(105),
            borderRadius: moderateScale(8),
            borderWidth: 1,
            borderColor: colors.themeColor,
          }}
        />
        {/* <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: colors.blackOpacity50,
            overflow: 'hidden',
          }}>
          <Text
            style={[
              styles.dateStyle,
              {
                marginLeft: moderateScale(12),
              },
            ]}>
            {localDate}
          </Text>
        </View> */}
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!loadingmore) return null;
    return (
      <View style={{alignItems: 'center', justifyContent: 'center', flex: 1}}>
        <ActivityIndicator size="small" color={colors.themeColor} />
      </View>
    );
  };

  const renderFooterPast = () => {
    if (!loadingmorepast) return null;
    return (
      <View style={{alignItems: 'center', justifyContent: 'center', flex: 1}}>
        <ActivityIndicator size="small" color={colors.themeColor} />
      </View>
    );
  };

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={'Palace'}
        settings
        analytic
        menu
        onPressAnalytic={() => navigation.navigate('analytics')}
        onPressMenu={() => setShowPassModal(true)}
        onPressSettings={() => navigation.navigate('settings')}
      />

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          marginTop: moderateScale(12),
        }}>
        {!info?.profileUrl ? (
          <FastImageComp
            url={personUrl}
            imageStyle={{
              width: moderateScale(100),
              height: moderateScale(100),
              borderRadius: moderateScale(12),
              borderWidth: 1,
              borderColor: colors.themeColor,
            }}
          />
        ) : (
          <View>
            <FastImageComp
              url={info?.profileUrl}
              imageStyle={{
                width: moderateScale(100),
                height: moderateScale(100),
                borderRadius: moderateScale(12),
                borderWidth: 1,
                borderColor: colors.themeColor,
                // marginTop: moderateScaleVertical(10),
              }}
            />
          </View>
        )}

        <View>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
            <Text
              style={{
                fontFamily: fontFamily.semiBold,
                color: colors.whiteColor,
                fontSize: textScale(16),
                maxWidth: width / 2,
              }}>
              {userData?.data?.name}
            </Text>
            {info?.isVerified === 'Verified' && <Verified />}
          </View>
          {count != null && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: moderateScale(12),
              }}>
              <Text
                style={{
                  fontFamily: fontFamily.semiBold,
                  color: colors.gray6,
                  fontSize: textScale(14),
                }}>
                Fans &nbsp;{' '}
                <Text
                  style={{
                    fontFamily: fontFamily.semiBold,
                    color: colors.whiteColor,
                    fontSize: textScale(14),
                  }}>
                  {count?.followersCount}
                </Text>
              </Text>
              {/* <Text
                style={{
                  fontFamily: fontFamily.semiBold,
                  color: colors.gray6,
                  fontSize: textScale(14),
                }}>
                Following &nbsp;{' '}
                <Text
                  style={{
                    fontFamily: fontFamily.semiBold,
                    color: colors.whiteColor,
                    fontSize: textScale(14),
                  }}>
                  {count?.followingCount}
                </Text>
              </Text> */}
            </View>
          )}
          <View style={{position: 'absolute', bottom: moderateScale(4)}}>
            <TouchableOpacity
              onPress={() => navigation.navigate('editpalace')}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.themeColor,
                width: moderateScale(160),
                borderRadius: moderateScale(6),
                padding: 5,
              }}>
              <Text
                style={{
                  textAlign: 'center',
                  color: colors.whiteColor,
                  fontFamily: fontFamily.bold,
                  fontSize: textScale(12),
                }}>
                Edit Profile
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      {/* <Text
        style={[
          styles.labelStyle,
          {marginTop: moderateScale(16), marginBottom: moderateScale(16)},
        ]}>
        About
      </Text> */}
      {/* <View>
        
        <FlatList
          data={Abouts}
          horizontal
          renderItem={renderItemAbout}
          keyExtractor={(item, index) => 'key' + index}
          // contentContainerStyle={{paddingLeft: moderateScale(52)}}
        />
      </View> */}

      <Text
        style={[
          styles.labelStyle,
          {marginTop: moderateScale(16), marginBottom: moderateScale(16)},
        ]}>
        Upcoming Lives
      </Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.themeColor} />
      ) : (
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          {lives.length < 2 ? (
            <FlatList
              data={[{type: 'button'}, ...lives]} // Add button as the first item
              horizontal
              renderItem={({item, index}) => {
                if (item.type === 'button') {
                  // Render the TouchableOpacity button as the first item
                  return (
                    <View
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: moderateScale(105),
                        height: moderateScale(105),
                        backgroundColor: colors.blackColor,
                      }}>
                      <TouchableOpacity
                        onPress={() => navigation.navigate('upcoming')}
                        activeOpacity={0.7}
                        style={{
                          width: moderateScale(55),
                          height: moderateScale(55),
                          borderRadius: moderateScale(6),
                          borderWidth: 1,
                          borderColor: colors.themeColor,
                          marginRight: 5,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: colors.blackColor,
                        }}>
                        <Plus />
                      </TouchableOpacity>
                    </View>
                  );
                } else {
                  // Render other items normally
                  return renderItemUpcoming({item, index});
                }
              }}
              keyExtractor={(item, index) => 'key' + index}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={renderFooter}
              ListEmptyComponent={
                <Text
                  style={{
                    textTransform: 'capitalize',
                    fontFamily: fontFamily.medium,
                    fontSize: textScale(14),
                    color: colors.themeColor,
                  }}>
                  No Upcoming Lives Found
                </Text>
              }
              // Disable scrolling if there's only one item + button
              scrollEnabled={lives.length > 2}
              showsHorizontalScrollIndicator={false} // Hide scroll bar
              contentContainerStyle={{
                // Adjust spacing when there's only one item
                paddingLeft: moderateScale(0),
                paddingRight: lives.length > 1 ? moderateScale(10) : 0,
              }}
            />
          ) : (
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View>
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: moderateScale(105),
                    height: moderateScale(105),
                    backgroundColor: colors.blackColor,
                  }}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('upcoming')}
                    activeOpacity={0.7}
                    style={{
                      width: moderateScale(55),
                      height: moderateScale(55),
                      borderRadius: moderateScale(6),
                      borderWidth: 1,
                      borderColor: colors.themeColor,
                      marginRight: 5,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.blackColor,
                    }}>
                    <Plus />
                  </TouchableOpacity>
                </View>
              </View>

              <FlatList
                data={lives}
                horizontal
                renderItem={renderItemUpcoming}
                keyExtractor={(item, index) => 'key' + index}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={
                  <Text
                    style={{
                      textTransform: 'capitalize',
                      fontFamily: fontFamily.medium,
                      fontSize: textScale(14),
                      color: colors.themeColor,
                    }}>
                    No Upcoming Lives Found
                  </Text>
                }
                // contentContainerStyle={{paddingLeft: moderateScale(100)}}
              />
            </View>
          )}
        </View>
      )}

      <Text
        style={[
          styles.labelStyle,
          {marginTop: moderateScale(16), marginBottom: moderateScale(16)},
        ]}>
        Past Lives
      </Text>
      {loadingPast ? (
        <ActivityIndicator size="large" color={colors.themeColor} />
      ) : (
        <View style={{flexDirection: 'row'}}>
          <FlatList
            data={pasts}
            horizontal
            renderItem={renderItemPast}
            keyExtractor={(item, index) => 'key' + index}
            onEndReached={handleLoadMorePast}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooterPast}
            ListEmptyComponent={
              <Text
                style={{
                  textTransform: 'capitalize',
                  fontFamily: fontFamily.medium,
                  fontSize: textScale(14),
                  color: colors.themeColor,
                }}>
                No Past Lives Found
              </Text>
            }
            // contentContainerStyle={{paddingLeft: moderateScale(100)}}
          />
        </View>
      )}

      <ModalComp
        key={'2'}
        animationIn="fadeInUp"
        animationOut="fadeOut"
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
              <Icon
                name="close-circle"
                color={colors.themeColor}
                size={34}
                onPress={() => setShowPassModal(false)}
              />
            </View>
            <View
              style={{
                padding: moderateScale(12),
                marginTop: moderateScale(12),
              }}>
              {/* <Text style={[styles.ModalTextColor, {color: colors.redColor}]}>
                Report
              </Text> */}
              {/* <View style={styles.lineStyle} /> */}
              <View style={[styles.ModalTextColor, {color: colors.redColor}]} />

              {/* <Text style={styles.ModalTextColor}>Block</Text> */}
              {/* <View style={styles.lineStyle} /> */}
              <Text style={styles.ModalTextColor}>Share this profile</Text>
              {/* <View style={styles.lineStyle} />
              <Text style={styles.ModalTextColor}>Copy Profile URL</Text>
              <View style={styles.lineStyle} />
              <Text style={styles.ModalTextColor}>Share this profile</Text> */}
            </View>
          </View>
        </View>
      </ModalComp>
    </WrapperContainer>
  );
};

export default PalaceScreen;

const styles = StyleSheet.create({
  labelStyle: {
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    fontSize: textScale(18),
  },
  dateStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
  },
  modalStyle: {
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(moderateScale(32)),
  },

  lineStyle: {
    width: width * 0.9,
    height: 1,
    backgroundColor: colors.gray5,
    opacity: 0.4,
    margin: moderateScale(14),
  },
  ModalTextColor: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    textAlign: 'center',
    color: colors.whiteColor,
  },
});
