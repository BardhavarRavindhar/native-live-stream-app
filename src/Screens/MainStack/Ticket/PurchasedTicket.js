import {
  ActivityIndicator,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import colors from '../../../styles/colors';
import moment from 'moment';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import NotFound from '../../../components/NotFound';
import Loader from '../../../components/Loader';
import HeaderComp from '../../../components/Header';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import fontFamily from '../../../styles/fontFamily';
import PlusIcon from 'react-native-vector-icons/AntDesign';
import momentTz from 'moment-timezone';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import ShareIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import {showError} from '../../../utils/helperFunctions';

const PurchasedTicket = ({route}) => {
  const {val} = route.params;
  const userData = useSelector(state => state.auth.userData);
  const isFocused = useIsFocused();
  const bottomTabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation();
  const [ticketCt, setTicketCt] = useState([]);
  const [loading, setLoading] = useState(false);

  const getTicketBought = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `ticket/getTicketSharingByUserId?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let data = res.data;
        if (data.status) {
          setTicketCt(res.data.data);
          setLoading(false);
        } else {
          setTicketCt([]);
          setLoading(false);
        }
      }
    } catch (error) {
      console.log('Error', error);
    }
  }, [userData?.data?._id]);

  const onPressClaimBack = useCallback(
    async value => {
      try {
        setLoading(true);
        let payload = {
          ticketId: value?._id,
        };

        const res = await axiosInstance.post('ticket/claimBackTicket', payload);
        if (res && res.data) {
          let data = res.data;
          if (data.status) {
            navigation.goBack();
            setLoading(false);
          }
        }
      } catch (err) {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          setLoading(false);
          showError(errResp.message);
        }
      }
    },
    [navigation],
  );

  const divideTicketsByType = tickets => {
    const sections = [
      {
        title: 'Royal Tickets',
        data: tickets.filter(ticket => ticket.ticketType === 'Royal'),
      },
      {
        title: 'VIP Tickets',
        data: tickets.filter(ticket => ticket.ticketType === 'Vip'),
      },
      {
        title: 'Basic Tickets',
        data: tickets.filter(ticket => ticket.ticketType === 'Basic'),
      },
    ];

    return sections.filter(section =>
      section.title.toLowerCase().includes(val.toLowerCase()),
    );
  };

  const sections = divideTicketsByType(ticketCt);

  const renderItem = ({item, index}) => {
    const utcDateTime = momentTz.utc(item?.expiryDate);
    const localTimeZone = momentTz.tz.guess();
    const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
    const showDate = convertedLocalTime.format('DD/MMM/YYYY');

    const todayDateTime = momentTz.tz(momentTz(), momentTz.tz.guess());
    const showTodayDate = todayDateTime.format('DD/MMM/YYYY');
    // console.log('showTodayDate', showTodayDate, showDate);

    // Check if expiry date has passed
    const hasExpired = convertedLocalTime.isBefore(todayDateTime, 'day');

    return (
      <View
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: colors.whiteColorOpacity20,
          margin: moderateScale(4),
          borderRadius: moderateScale(12),
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: moderateScale(12),
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <View style={{gap: 6}}>
              {/* <Text
                style={[
                  styles.textStyle,
                  { fontSize: textScale(16), color: colors.whiteColor },
                ]}>
                {item?.ticketType}
              </Text> */}

              <Text style={styles.textStyle}>Limit : {item?.limitPerUser}</Text>
              <Text style={styles.textStyle}>Left : {item?.ticketNo}</Text>
              <Text style={styles.dateStyle}>Expiry : {showDate}</Text>
            </View>
          </View>
          <View
            style={{
              marginLeft: moderateScale(12),
              gap: 6,
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            {/* Conditionally render the share button if the ticket has not expired */}
            {!hasExpired ? (
              <TouchableOpacity
                disabled={item?.ticketNo === 0}
                onPress={() => navigation.navigate('scan', {value: item})}>
                <ShareIcon
                  name="share-circle"
                  size={28}
                  color={
                    item?.ticketNo !== 0
                      ? item?.ticketType === 'Royal'
                        ? '#BB8A01'
                        : item?.ticketType === 'Vip'
                        ? colors.gray1
                        : '#B2643D'
                      : colors.blackColor
                  }
                  style={{marginRight: moderateScale(8)}}
                />
              </TouchableOpacity>
            ) : (
              <>
                {item?.ticketNo !== 0 ? (
                  <TouchableOpacity
                    disabled={item?.ticketNo === 0}
                    onPress={() => onPressClaimBack(item)}>
                    <View
                      style={{
                        backgroundColor: colors.tabs,
                        borderRadius: moderateScale(12),
                        marginRight: moderateScale(12),
                      }}>
                      <Text style={styles.textStyleLg}>Claim back</Text>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity disabled={item?.ticketNo === 0}>
                    <View
                      style={{
                        backgroundColor: colors.blackColor,
                        borderRadius: moderateScale(12),
                        marginRight: moderateScale(12),
                      }}>
                      <Text
                        style={[
                          styles.textStyleLg,
                          {color: colors.blackColor},
                        ]}>
                        Claim back
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      </View>
    );
  };

  useEffect(() => {
    getTicketBought();
  }, [getTicketBought, isFocused]);

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={'Share Ticket'}
        back
        onPress={() => navigation.goBack()}
      />
      <View
        style={{
          position: 'absolute',
          bottom: bottomTabBarHeight + moderateScale(12),
          left: 0,
          right: 0,
        }}>
        <TouchableOpacity
          style={styles.buttonContainer}
          onPress={() => navigation.navigate('addticket', {val})}>
          <View style={{flexDirection: 'row', justifyContent: 'center'}}>
            <PlusIcon name="plus" color={colors.whiteColor} size={24} />
            <Text style={[styles.textStyless, {marginLeft: moderateScale(8)}]}>
              Share Ticket
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Loader />
      ) : (
        <>
          <View
            style={{
              marginBottom: bottomTabBarHeight + moderateScale(52),
              flex: 1,
            }}>
            <SectionList
              sections={sections}
              renderItem={renderItem}
              stickySectionHeadersEnabled={true}
              keyExtractor={(item, index) => 'key' + index}
              renderSectionHeader={({section: {title, data}}) => {
                // Only show the header if the section has items in the data array
                if (data && data.length > 0) {
                  return (
                    <View style={{alignItems: 'center'}}>
                      <View
                        style={{
                          backgroundColor:
                            title === 'Royal Tickets'
                              ? '#BB8A01'
                              : title === 'VIP Tickets'
                              ? colors.gray1
                              : '#B2643D',
                          borderRadius: moderateScale(12),
                          width: width / 2.4,
                          padding: 1,
                          alignItems: 'center',
                        }}>
                        <Text style={styles.textStyleLg}>{title}</Text>
                      </View>
                    </View>
                  );
                }
                return null; // Do not render the header if there are no items
              }}
              ListEmptyComponent={<NotFound message={'No Tickets'} />}
            />
          </View>
        </>
      )}
    </WrapperContainer>
  );
};

export default PurchasedTicket;

const styles = StyleSheet.create({
  textStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.medium,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },

  textStyleLg: {
    fontSize: textScale(14),
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    textTransform: 'capitalize',
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(2),
  },
  dateStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.bold,
    color: colors.gray5,
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: colors.whiteColor,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
  buttonContainer: {
    borderRadius: moderateScale(24),
    backgroundColor: colors.tabs,
    height: moderateScale(40),
    justifyContent: 'center',
  },
  textStyless: {
    fontFamily: fontFamily.bold,
    color: colors.whiteColor,
    fontSize: textScale(18),
    textAlign: 'center',
  },
});
