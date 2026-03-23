import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/Feather';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import FastImageComp from '../../../components/FastImageComp';
import {CoverUrl, personUrl} from '../../../utils/config';
import Modal from 'react-native-modal';
import moment from 'moment';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import Loader from '../../../components/Loader';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import NotFound from '../../../components/NotFound';
import momentTz from 'moment-timezone';
const AnalyticsScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const userData = useSelector(state => state.auth.userData);
  const bottomTabBarHeight = useBottomTabBarHeight();
  const [allDataFetched, setAllDataFetched] = useState(false);
  const [analytics, setAnalytics] = useState([]);
  const [offset, setOffset] = useState(1);
  const [loading, setLoading] = useState(false);
  const [load, setLoad] = useState([]);
  const [modalVisible, istModalVisible] = useState(false);
  // const Past = [
  //   {date: '18 May 2024', name: 'Anirudh', place: 'India', _id: 1},
  //   {date: '22 June 2024', name: 'Ashu', place: 'India', _id: 2},
  // ];

  const [selectedFilter, setSelectedFilter] = useState(null);
  const [filterData, setFilterData] = useState([
    {
      text: 'Last 7 Days',
      isChecked: false,
      id: 0,
    },
    {
      text: 'Last 1 Month',
      isChecked: false,
      id: 1,
    },
    {
      text: 'Last 3 Month',
      isChecked: false,
      id: 2,
    },
    {
      text: 'Lsst 1 Year',
      isChecked: false,
      id: 3,
    },
  ]);

  // const handlePressFilter = index => {
  //   const updatedFilterData = filterData.map((item, i) => {
  //     if (i === index) {
  //       return {...item, isChecked: true};
  //     } else {
  //       return {...item, isChecked: false};
  //     }
  //   });
  //   setFilterData(updatedFilterData);
  //   setSelectedFilter(index);
  //   istModalVisible(false);
  // };

  // const dataToRender = () => {
  //   const currentDate = new Date();

  //   const filterByDate = (dateString, days) => {
  //     const targetDate = new Date(dateString);
  //     const timeDifference = currentDate - targetDate;
  //     const daysDifference = timeDifference / (1000 * 3600 * 24);
  //     return daysDifference <= days;
  //   };

  //   switch (selectedFilter) {
  //     case 0:
  //       return analytics.filter(item => filterByDate(item.scheduleDate, 7));

  //     case 1:
  //       return analytics.filter(item => filterByDate(item.scheduleDate, 30));

  //     case 2:
  //       return analytics.filter(item => filterByDate(item.scheduleDate, 90));

  //     case 3:
  //       return analytics.filter(item => filterByDate(item.scheduleDate, 365));

  //     default:
  //       return analytics;
  //   }
  //   // console.log('filteredData', filteredData);
  // };

  const fetchAnalyticsApi = useCallback(
    async (page = offset) => {
      if (loading || allDataFetched) return; // Prevent multiple API calls
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `content/getContentByArtist?userId=${userData?.data?._id}&limit=9&page=${page}`,
        );
        if (res && res.data) {
          console.log('res', res.data);

          const newLives = res.data.data.content;
          // console.log('newLives', newLives);

          if (newLives.length === 0) {
            setAllDataFetched(true); // No more data to fetch
          } else {
            setAnalytics(prevLives => [...prevLives, ...newLives]);
            setOffset(prevOffset => prevOffset + 1);
          }
        }
      } catch (error) {
        console.log('Error fetching support history', error);
      } finally {
        setLoading(false);
      }
    },
    [allDataFetched, loading, offset, userData?.data?._id],
  );

  const onPressParticular = async (value, index) => {
    try {
      setLoad({[index]: true});
      const res = await axiosInstance.get(
        `/ticket/getTicketBuyedById?contentId=${value._id}`, // query
      );
      if (res && res.data) {
        let respp = res.data.data;
        navigation.navigate('liveanalytics', {
          data: respp,
          profile: value.userId,
        });
        setLoad({[index]: false});
      }
    } catch (error) {
      setLoad({[index]: false});
    }
  };
  const renderFooter = () => (
    <View style={styles.footer}>
      {loading && <ActivityIndicator size="large" color={colors.themeColor} />}
    </View>
  );

  const renderItemPast = ({item, index}) => {
    const utcDateTime = momentTz.utc(item?.completeTime);
    const localTimeZone = momentTz.tz.guess();
    const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
    const localDate = convertedLocalTime.format('DD/MMM/YYYY');

    return (
      <View
        style={{
          padding: moderateScale(5),
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onPressParticular(item, index)}>
          <View
            style={{
              width: width / 3.4,
              height: moderateScale(150),
              borderRadius: moderateScale(26),
              borderWidth: 1.5,
              borderColor: colors.themeColor,
              backgroundColor: colors.blackOpacity15,
            }}>
            {/* <FastImageComp
              url={item?.thumbImage !== undefined ? item?.thumbImage : CoverUrl}
              imageStyle={{
                width: width / 3.4,
                height: moderateScale(150),
                borderRadius: moderateScale(26),
                borderWidth: 1.5,
                borderColor: colors.themeColor,
              }}
            /> */}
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
              <Text
                style={{
                  color: colors.whiteColor,
                  fontFamily: fontFamily.semiBold,
                  textAlign: 'center',
                  fontSize: textScale(24),
                }}>
                $ {item?.netProfit.toFixed(2)}
              </Text>
              <Text style={[styles.dateStyle, {marginLeft: moderateScale(12)}]}>
                {localDate}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  gap: moderateScale(5),
                  alignItems: 'center',
                  marginLeft: moderateScale(10),
                }}>
                {load[index] ? (
                  <ActivityIndicator size={'small'} color={colors.themeColor} />
                ) : (
                  <FastImageComp
                    url={
                      item?.userId?.profileUrl !== null &&
                      item?.userId?.profileUrl !== undefined
                        ? item?.userId?.profileUrl
                        : personUrl
                    }
                    imageStyle={{
                      width: moderateScale(26),
                      height: moderateScale(26),
                      borderRadius: moderateScale(13),
                    }}
                  />
                )}
                <View>
                  <Text style={[styles.nameStyle, {width: width / 5}]}>
                    {item?.userId?.name}
                  </Text>
                  <Text style={styles.placeStyle}>
                    {item?.categoryId?.name}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  useEffect(() => {
    fetchAnalyticsApi();
  }, [fetchAnalyticsApi]);

  return (
    <WrapperContainer>
      {/* header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: moderateScale(12),
          // paddingHorizontal: moderateScale(12),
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
            Analytics
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('totanalytic')}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <Text
            style={{
              fontFamily: fontFamily.medium,
              color: colors.green,
              fontSize: textScale(14),
            }}>
            Total Revenue
          </Text>
        </TouchableOpacity>
      </View>

      {/* {loading ? (
        <Loader />
      ) : ( */}
      <View
        style={{
          marginLeft: moderateScale(8),
          marginTop: moderateScale(12),
          flex: 1,
          marginBottom: bottomTabBarHeight + moderateScale(6),
        }}>
        <FlatList
          data={analytics}
          renderItem={renderItemPast}
          numColumns={3}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={<NotFound message="No Data Found" />}
          onEndReached={fetchAnalyticsApi}
          onEndReachedThreshold={0.5}
          keyExtractor={(item, index) => 'key' + index}
        />
      </View>
      {/* )} */}
    </WrapperContainer>
  );
};

export default AnalyticsScreen;

const styles = StyleSheet.create({
  txtStyle: {
    fontFamily: fontFamily.regular,
    fontSize: textScale(14),
    textAlign: 'center',
    color: colors.whiteColor,
    padding: moderateScale(12),
    borderBottomWidth: 1,
    borderBottomColor: colors.whiteColor,
  },
  txtStyle1: {
    fontFamily: fontFamily.regular,
    fontSize: textScale(14),
    textAlign: 'center',
    color: colors.whiteColor,
    padding: moderateScale(8),
  },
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
