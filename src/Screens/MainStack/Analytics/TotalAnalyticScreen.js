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
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/Feather';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import FastImageComp from '../../../components/FastImageComp';
import {personUrl} from '../../../utils/config';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import Loader from '../../../components/Loader';
const TotalAnalyticScreen = () => {
  const navigation = useNavigation();
  const bottomTabBarHeight = useBottomTabBarHeight();
  const isFocused = useIsFocused();
  const userData = useSelector(state => state.auth.userData);
  const [loading, setLoading] = useState(false);
  const [totalData, setData] = useState(undefined);
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `/ticket/totalTicketBuyed?userId=${userData.data._id}`, // params
        );
        if (res && res.data) {
          let respp = res.data.data;
          //  console.log('resp', respp);
          setData(respp);
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
      }
    })();
  }, [userData, isFocused]);

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      {/* header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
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
            Total Revenue
          </Text>
        </View>
        {/* <Icon name="filter" color={colors.themeColor} size={24} /> */}
      </View>
      {loading ? (
        <Loader />
      ) : (
        <ScrollView>
          <View>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Tickets Sold
            </Text>
            <View
              style={{
                padding: moderateScale(12),
                backgroundColor: 'rgba(18, 152, 38, 0.3)',
                borderRadius: moderateScale(12),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  // marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>Royal Ticket</Text>
                <View
                  style={{
                    backgroundColor: 'rgba(187, 138, 1, 1)',
                    padding: moderateScale(8),
                    borderRadius: moderateScale(8),
                    paddingHorizontal: moderateScale(16),
                    minWidth: moderateScale(75),
                  }}>
                  <Text
                    style={{
                      fontSize: textScale(14),
                      fontFamily: fontFamily.bold,
                      color: colors.whiteColor,
                      textTransform: 'capitalize',
                      textAlign: 'center',
                    }}>
                    {totalData?.ticketsByType[0]?.count}
                  </Text>
                </View>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  // marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>VIP Ticket</Text>
                <View
                  style={{
                    backgroundColor: 'rgba(110, 110, 110, 1)',
                    padding: moderateScale(8),
                    borderRadius: moderateScale(8),
                    paddingHorizontal: moderateScale(16),
                    minWidth: moderateScale(75),
                  }}>
                  <Text
                    style={{
                      fontSize: textScale(14),
                      fontFamily: fontFamily.bold,
                      color: colors.whiteColor,
                      textTransform: 'capitalize',
                      textAlign: 'center',
                    }}>
                    {totalData?.ticketsByType[1]?.count}
                  </Text>
                </View>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  // marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>Basic Ticket</Text>
                <View
                  style={{
                    backgroundColor: 'rgba(178, 100, 61, 1)',
                    padding: moderateScale(8),
                    borderRadius: moderateScale(8),
                    paddingHorizontal: moderateScale(16),
                    minWidth: moderateScale(75),
                  }}>
                  <Text
                    style={{
                      fontSize: textScale(14),
                      fontFamily: fontFamily.bold,
                      color: colors.whiteColor,
                      textTransform: 'capitalize',
                      textAlign: 'center',
                    }}>
                    {totalData?.ticketsByType[2]?.count}
                  </Text>
                </View>
              </View>
            </View>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Sale Revenue
            </Text>
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                padding: moderateScale(12),
                backgroundColor: 'rgba(18, 152, 38, 0.3)',
                borderRadius: moderateScale(12),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: moderateScale(8),
                }}>
                <Text
                  style={[
                    styles.textStyle,
                    {
                      color: colors.gray6,
                      width: width / 5.5,
                      marginLeft: moderateScale(12),
                    },
                  ]}>
                  Ticket
                </Text>
                <Text
                  style={[
                    styles.textStyle,
                    {
                      color: colors.gray6,
                      width: width / 5.5,
                      marginLeft: moderateScale(12),
                    },
                  ]}>
                  Price
                </Text>
                <Text
                  style={[
                    styles.textStyle,
                    {
                      color: colors.gray6,
                      width: width / 5.5,
                      marginLeft: moderateScale(12),
                    },
                  ]}>
                  Qty
                </Text>
                <Text
                  style={[
                    styles.textStyle,
                    {
                      color: colors.gray6,
                      width: width / 5.5,
                      marginLeft: moderateScale(12),
                    },
                  ]}>
                  Total
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle1]}>Royal</Text>
                <Text style={[styles.textStyle1]}>
                  $ {totalData?.oneTicketPrice?.royal}
                </Text>
                <Text style={[styles.textStyle1]}>
                  x {totalData?.ticketsByType[0]?.count}
                </Text>
                <Text style={[styles.textStyle1]}>
                  $ {totalData?.price?.royalPrice}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle1]}>Vip</Text>
                <Text style={[styles.textStyle1]}>
                  $ {totalData?.oneTicketPrice?.vip}
                </Text>
                <Text style={[styles.textStyle1]}>
                  x {totalData?.ticketsByType[1]?.count}
                </Text>
                <Text style={[styles.textStyle1]}>
                  $ {totalData?.price?.vipPrice}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle1]}>Basic</Text>
                <Text style={[styles.textStyle1]}>
                  $ {totalData?.oneTicketPrice?.basic}
                </Text>
                <Text style={[styles.textStyle1]}>
                  x {totalData?.ticketsByType[2]?.count}
                </Text>
                <Text style={[styles.textStyle1]}>
                  $ {totalData?.price?.basicPrice}
                </Text>
              </View>
            </View>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Revenue Breakdown
            </Text>
            <View
              style={{
                padding: moderateScale(12),
                backgroundColor: 'rgba(18, 152, 38, 0.3)',
                borderRadius: moderateScale(12),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  // marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>Total Revenue</Text>

                <Text
                  style={{
                    fontSize: textScale(14),
                    fontFamily: fontFamily.bold,
                    color: colors.whiteColor,
                    textTransform: 'capitalize',
                  }}>
                  $ {totalData?.totalRevenue.toFixed(2)}
                </Text>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  // marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>Processing Fees</Text>
                <Text
                  style={{
                    fontSize: textScale(14),
                    fontFamily: fontFamily.bold,
                    color: colors.whiteColor,
                    textTransform: 'capitalize',
                  }}>
                  $ {totalData?.processingFees.toFixed(2)}
                </Text>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>JamRack Comission</Text>
                <Text
                  style={{
                    fontSize: textScale(14),
                    fontFamily: fontFamily.bold,
                    color: colors.whiteColor,
                    textTransform: 'capitalize',
                  }}>
                  $ {totalData?.jamrackCommission.toFixed(2)}
                </Text>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  //   marginBottom: moderateScale(8),
                }}>
                <Text style={[styles.textStyle]}>Your Net Profit</Text>
                <View
                  style={{
                    backgroundColor: 'rgba(187, 138, 1, 1)',
                    padding: moderateScale(8),
                    borderRadius: moderateScale(8),
                    paddingHorizontal: moderateScale(16),
                    minWidth: moderateScale(75),
                  }}>
                  <Text
                    style={{
                      fontSize: textScale(14),
                      fontFamily: fontFamily.bold,
                      color: colors.whiteColor,
                      textTransform: 'capitalize',
                      textAlign: 'center',
                    }}>
                    $ {totalData?.netProfit.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </WrapperContainer>
  );
};

export default TotalAnalyticScreen;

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
  textStyle: {
    fontSize: textScale(16),
    fontFamily: fontFamily.regular,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
  textStyle1: {
    fontSize: textScale(14),
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    // alignSelf: 'center',
    // textAlign: 'left',
    width: width / 5.5,
    marginLeft: moderateScale(12),
  },
  dateStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: colors.whiteColor,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
});
