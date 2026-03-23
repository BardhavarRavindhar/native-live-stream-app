import {
  FlatList,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Share,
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
import {CoverUrl, personUrl} from '../../../utils/config';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import MaterialIconCommunity from 'react-native-vector-icons/MaterialCommunityIcons';
import RNFetchBlob from 'rn-fetch-blob';
import reactNativeHTMLToPdf from 'react-native-html-to-pdf';
import momentTz from 'moment-timezone';
import moment from 'moment';
import {showSucess} from '../../../utils/helperFunctions';
import {isPermitted} from '../../../utils/Permission';
import axiosInstance from '../../../utils/axiosInstance';
const LiveAnalyticScreen = ({route}) => {
  const {data, profile} = route.params;
  const isFocused = useIsFocused();

  const navigation = useNavigation();
  const [expandedIndex, setExpandedIndex] = useState([
    'Tickets Sold',
    'Sale Revenue',
    'Revenue Breakdown',
  ]);
  const [gifts, setGifts] = useState({});
  const [qty, setQty] = useState(null);
  const [load, setLoad] = useState(false);
  const bottomTabBarHeight = useBottomTabBarHeight();

  const onPressOpenButton = value => {
    LayoutAnimation.configureNext({
      duration: 200,
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.scaleY,
      },
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    setExpandedIndex(prevState =>
      prevState.includes(value)
        ? prevState.filter(item => item !== value)
        : [...prevState, value],
    );
  };

  useEffect(() => {
    (async () => {
      try {
        setLoad(true);
        const res = await axiosInstance.get(
          `ticket/getShippingAddress?contentId=${data?.content[0]?._id}`,
        );
        if (res && res.data) {
          setGifts(res.data.data.sizeDetails);
          setQty(res.data.data);
          setLoad(false);
        }
      } catch (error) {
        setLoad(false);
      }
    })();
  }, [data, isFocused]);

  // const sizeDetails = {
  //   Small: [],
  //   Medium: [
  //     {
  //       name: 'Ravindhar',
  //       address: 'gtrrererer',
  //       size: 'Medium',
  //     },
  //     {
  //       name: 'Emily',
  //       address: 'are you comedy me',
  //       size: 'Large',
  //     },
  //   ],
  //   Large: [],
  // };
  // console.log('sizeDetails', sizeDetails);
  // console.log('gif', gifts);
  // Check if there are any details to display
  const detailsExist = Object.values(gifts).some(details => details.length > 0);
  console.log('gifts', gifts);
  let detailsHTML = '';
  if (detailsExist) {
    detailsHTML += `
    <table border="1" style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <thead>
        <tr>
         <th style="padding: 8px;">SNo.</th>
          <th style="padding: 8px;">Name</th>
          <th style="padding: 8px;">Address</th>
          <th style="padding: 8px;">Size</th>
          <th style="padding: 8px;">Item</th>
        </tr>
      </thead>
      <tbody>
  `;

    let serialNo = 1;

    for (let size in gifts) {
      gifts[size].forEach(detail => {
        detailsHTML += `
        <tr>
         <td style="padding: 8px; text-align: left; margin-left: 10px;">${serialNo}</td>
          <td style="padding: 8px; text-align: left; margin-left: 10px;">${detail?.name}</td>
          <td style="padding: 8px; text-align: left; margin-left: 10px;">${detail?.address}</td>
          <td style="padding: 8px; text-align: left; margin-left: 10px;">${detail?.size}</td>
          <td style="padding: 8px; text-align: left; margin-left: 10px;">${qty?.gifts}</td>
        </tr>
      `;
        serialNo++; // Increment serial number
      });
    }

    detailsHTML += `
      </tbody>
    </table>
  `;
  } else {
    detailsHTML = '<p>No shipping details available.</p>';
  }
  const generatePdf = async () => {
    const timestamp = Date.now();
    const fileName = `Details${timestamp}`;
    const options = {
      html: `<div>
          <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
          <h1 style="margin: 0; text-align: center; border-bottom: 1px solid black;">Shipping Details</h1>
          </div>
          <div style='margin-bottom: 20px'>
      ${detailsHTML}
      </div>
     

    <div style="position: absolute; bottom: 5px; left: 50%; transform: translateX(-50%); text-align: center; font-size: 16px; color: rgba(0, 0, 0, 0.5);">
    ©JamRack
    </div>
    </div>
          `,
      fileName: fileName,
      directory: 'Documents',
      base64: true,
    };

    const file = await reactNativeHTMLToPdf.convert(options);
    if (Platform.OS === 'ios') {
      downloadPDFToLocal(file.filePath);
    } else {
      let filePath = RNFetchBlob.fs.dirs.DownloadDir + `/${fileName + '.pdf'}`;
      RNFetchBlob.fs
        .writeFile(filePath, file.base64, 'base64')
        .then(response => {
          showSucess('File Saved to downloads directory !!');
        })
        .catch(err => {
          console.log('e', err);
        });
    }
  };

  const downloadPDFToLocal = async filePath => {
    try {
      const timestamp = Date.now();
      const fileName = `Details${timestamp}.pdf`;
      const dirs = RNFetchBlob.fs.dirs;
      const destPath = `${dirs.DocumentDir}/${fileName}`;

      await RNFetchBlob.fs.cp(filePath, destPath);

      if (Platform.OS === 'ios') {
        const options = {
          type: 'application/pdf',
          url: `file://${destPath}`,
          saveToFiles: true,
        };
        let actions = await Share.share(options);
        if (actions.action === 'sharedAction') {
          showSucess('Saved to Files directory !!');
        } else {
        }
      }
    } catch (error) {
      console.log('Error downloading file:', error);
    }
  };

  const onPressCheckPremission = async () => {
    if (await isPermitted()) {
      generatePdf();
    }
  };

  const utcDateTime = momentTz.utc(data?.content[0].completeTime);
  const localTimeZone = momentTz.tz.guess();
  const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
  const localDate = convertedLocalTime.format('DD/MMM/YYYY');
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
            Live Analytics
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
      <ScrollView>
        <View style={{marginBottom: bottomTabBarHeight}}>
          <View style={{alignItems: 'center', marginTop: moderateScale(12)}}>
            <FastImageComp
              url={
                data?.content[0]?.thumbImage !== undefined
                  ? data?.content[0]?.thumbImage
                  : CoverUrl
              }
              imageStyle={{
                width: width * 0.92,
                height: moderateScale(250),
                borderRadius: moderateScale(20),
              }}
            />

            <View
              style={{
                position: 'absolute',
                left: moderateScale(12),
                top: moderateScale(8),
                paddingHorizontal: moderateScale(18),
              }}>
              <Text
                style={{
                  fontFamily: fontFamily.semiBold,
                  fontSize: textScale(16),
                  color: colors.themeColor,
                }}>
                {localDate}
              </Text>
            </View>
            <View
              style={{
                position: 'absolute',
                left: moderateScale(12),
                bottom: moderateScale(8),
                paddingHorizontal: moderateScale(18),
              }}>
              <TouchableOpacity>
                <View
                  style={{
                    flexDirection: 'row',
                    gap: moderateScale(5),
                    alignItems: 'center',
                  }}>
                  <FastImageComp
                    url={
                      profile?.profileUrl !== null &&
                      profile?.profileUrl !== undefined
                        ? profile?.profileUrl
                        : personUrl
                    }
                    imageStyle={{
                      width: moderateScale(42),
                      height: moderateScale(42),
                      borderRadius: moderateScale(21),
                    }}
                  />

                  <View>
                    <Text
                      style={[
                        styles.nameStyle,
                        {
                          fontSize: textScale(14),
                          fontFamily: fontFamily.medium,
                        },
                      ]}>
                      {data?.content[0]?.userData[0]?.name}
                    </Text>
                    <Text
                      style={[
                        styles.placeStyle,
                        {
                          fontSize: textScale(14),
                          fontFamily: fontFamily.regular,
                        },
                      ]}>
                      {data?.content[0]?.categoryData[0]?.name}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => onPressOpenButton('Tickets Sold')}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Tickets Sold
            </Text>
            <MaterialIcon
              name={
                expandedIndex.includes('Tickets Sold')
                  ? 'keyboard-arrow-up'
                  : 'keyboard-arrow-down'
              }
              size={28}
              color={colors.whiteColor}
            />
          </TouchableOpacity>
          {expandedIndex.includes('Tickets Sold') && (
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
                    {data?.ticket?.royal}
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
                    {data?.ticket?.vip}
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
                    {data?.ticket?.basic}
                  </Text>
                </View>
              </View>
            </View>
          )}
          <TouchableOpacity
            onPress={() => onPressOpenButton('Sale Revenue')}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Sale Revenue
            </Text>
            <MaterialIcon
              name={
                expandedIndex.includes('Sale Revenue')
                  ? 'keyboard-arrow-up'
                  : 'keyboard-arrow-down'
              }
              size={28}
              color={colors.whiteColor}
            />
          </TouchableOpacity>
          {expandedIndex.includes('Sale Revenue') && (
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
                  $ {data?.oneTicketPrice?.royal}
                </Text>
                <Text style={[styles.textStyle1]}>x {data?.ticket?.royal}</Text>
                <Text style={[styles.textStyle1]}>
                  $ {data?.price?.royalPrice}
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
                  $ {data?.oneTicketPrice?.vip}
                </Text>
                <Text style={[styles.textStyle1]}>x {data?.ticket?.vip}</Text>
                <Text style={[styles.textStyle1]}>
                  $ {data?.price?.vipPrice}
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
                  $ {data?.oneTicketPrice?.basic}
                </Text>
                <Text style={[styles.textStyle1]}>x {data?.ticket?.basic}</Text>
                <Text style={[styles.textStyle1]}>
                  $ {data?.price?.basicPrice}
                </Text>
              </View>
            </View>
          )}

          <View
            onPress={() => onPressOpenButton('Gift Items')}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Gift Items
            </Text>
            {!load && (
              <TouchableOpacity
                onPress={onPressCheckPremission}
                activeOpacity={0.7}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: moderateScale(12),
                  marginBottom: moderateScale(12),
                }}>
                <MaterialIconCommunity
                  name="download"
                  color={colors.themeColor}
                  size={20}
                />
                <Text
                  style={[
                    styles.dateStyle,
                    {
                      color: colors.gray5,
                      fontSize: textScale(14),
                      fontFamily: fontFamily.medium,
                      marginLeft: moderateScale(4),
                    },
                  ]}>
                  Shipping Details
                </Text>
              </TouchableOpacity>
            )}
          </View>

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
              <Text style={[styles.textStyle, {color: colors.gray5}]}>
                Size
              </Text>
              <Text style={[styles.textStyle, {color: colors.gray5}]}>Qty</Text>
            </View>
            <View style={styles.lineStyle} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                // marginBottom: moderateScale(8),
              }}>
              <Text style={[styles.textStyle]}>Small</Text>
              <Text style={[styles.textStyle]}>{qty?.royalTickets?.Small}</Text>
            </View>
            <View style={styles.lineStyle} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                // marginBottom: moderateScale(8),
              }}>
              <Text style={[styles.textStyle]}>Medium</Text>
              <Text style={[styles.textStyle]}>
                {qty?.royalTickets?.Medium}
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
              <Text style={[styles.textStyle]}>Large</Text>
              <Text style={[styles.textStyle]}>{qty?.royalTickets?.Large}</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => onPressOpenButton('Revenue Breakdown')}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text
              style={[
                styles.dateStyle,
                {marginTop: moderateScale(12), marginBottom: moderateScale(12)},
              ]}>
              Revenue Breakdown
            </Text>
            <MaterialIcon
              name={
                expandedIndex.includes('Revenue Breakdown')
                  ? 'keyboard-arrow-up'
                  : 'keyboard-arrow-down'
              }
              size={28}
              color={colors.whiteColor}
            />
          </TouchableOpacity>
          {expandedIndex.includes('Revenue Breakdown') && (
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
                  $ {data?.totalRevenue}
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
                  $ {data?.processingFees.toFixed(2)}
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
                  $ {data?.jamrackCommission.toFixed(2)}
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
                    $ {data?.netProfit.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </WrapperContainer>
  );
};

export default LiveAnalyticScreen;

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
