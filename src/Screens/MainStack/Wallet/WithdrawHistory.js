import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import FastImageComp from '../../../components/FastImageComp';
import {personUrl} from '../../../utils/config';
import Modal from 'react-native-modal';
import moment from 'moment';
import LinearGradient from 'react-native-linear-gradient';
import {ButtonComp} from '../../../components/ButtonComp';
import {useSelector} from 'react-redux';
import axiosInstance from '../../../utils/axiosInstance';
import ModalComp from '../../../components/ModalComp';
import Clipboard from '@react-native-clipboard/clipboard';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Loader from '../../../components/Loader';
import NotFound from '../../../components/NotFound';
const WithdrawHistory = () => {
  const navigation = useNavigation();
  const bottomTabBarHeight = useBottomTabBarHeight();
  const [loading, setLoading] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [value, setValue] = useState(undefined);
  const isFocused = useIsFocused();
  const [history, setHistory] = useState([]);
  const userData = useSelector(state => state.auth.userData);

  const [copiedText, setCopiedText] = useState('');

  const copyToClipboard = () => {
    Clipboard.setString(value?.paymentId);
  };

  // const fetchCopiedText = async () => {
  //   const text = await Clipboard.getString();
  //   setCopiedText(text);
  // };
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getWithdrawHistory();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  useEffect(() => {
    getWithdrawHistory();
  }, [isFocused]);

  const getWithdrawHistory = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `/ticket/withdrawHistory?userId=${userData.data._id}`,
      );
      if (res && res.data) {
        let respp = res.data.data;
        console.log('respp', respp);

        setHistory(respp);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  const onPressCard = item => {
    setValue(item);
    setShowPassModal(true);
  };
  const renderItem = ({item}) => {
    const date = moment(item.createdAt);
    const formattedDate = date.format('h:mm A');
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={() => onPressCard(item)}>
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
            {item?.withdrawBy === 'Stripe' ? (
              <Image source={require('../../../assets/images/stripe.png')} />
            ) : (
              <Image source={require('../../../assets/images/cheque.png')} />
            )}

            <View style={{marginLeft: moderateScale(12), gap: 6}}>
              <Text style={styles.textStyle}>
                Withdrawal With {item?.withdrawBy}
              </Text>
              <Text style={styles.dateStyle}>{formattedDate}</Text>
            </View>
          </View>
          <View style={{marginLeft: moderateScale(12), gap: 6}}>
            <Text style={styles.priceStyle}>- $ {item?.withdrawAmount}</Text>
            <View
              style={{
                // width: moderateScale(20),
                // height: 50,
                padding: moderateScale(4),
                paddingHorizontal: moderateScale(12),
                backgroundColor:
                  item?.status === 'Pending'
                    ? colors.gray2
                    : item?.status === 'Initiated'
                    ? colors.themeColor
                    : colors.green,
                borderRadius: moderateScale(12),
              }}>
              <Text style={styles.textStyle}>{item?.status}</Text>
            </View>
          </View>
        </View>
        <View style={styles.lineStyle} />
      </TouchableOpacity>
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
            Withdrawal History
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
            ListEmptyComponent={<NotFound message={'No data found'} />}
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
          <View>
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
            <Text
              style={{
                color: colors.whiteColor,
                fontFamily: fontFamily.semiBold,
                fontSize: moderateScale(16),
                textAlign: 'center',
                marginTop: moderateScale(12),
              }}>
              Transaction Details
            </Text>
            <View style={{padding: moderateScale(12)}}>
              <Text
                style={{
                  color: colors.whiteColor,
                  fontSize: textScale(18),
                  fontFamily: fontFamily.medium,
                }}>
                $ {value?.withdrawAmount}
              </Text>
              <Text
                style={{
                  color: colors.whiteColor,
                  fontFamily: fontFamily.regular,
                  fontSize: moderateScale(14),
                }}>
                Withdrawal : {value?.status}
              </Text>
            </View>
          </View>

          <View style={{padding: moderateScale(12)}}>
            <Text
              style={{
                color: colors.whiteColor,
                fontSize: textScale(14),
                fontFamily: fontFamily.regular,
              }}>
              Transaction Id
            </Text>

            <View style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
              <Text
                style={{
                  color: colors.whiteColor,
                  fontFamily: fontFamily.medium,
                  fontSize: moderateScale(14),
                }}>
                {value?.paymentId}
              </Text>
              <Icons
                name="copy-outline"
                color={colors.themeColor}
                size={20}
                onPress={copyToClipboard}
              />
            </View>
          </View>

          <View
            style={{
              padding: moderateScale(12),
              marginBottom: moderateScale(24),
            }}>
            <Text
              style={{
                color: colors.whiteColor,
                fontSize: textScale(14),
                fontFamily: fontFamily.regular,
              }}>
              Received At
            </Text>
            <Text
              style={{
                color: colors.whiteColor,
                fontFamily: fontFamily.medium,
                fontSize: moderateScale(14),
              }}>
              {moment(value?.createdAt).format('DD MMMM YYYY, h:mm A')}
            </Text>
          </View>
        </View>
      </ModalComp>
    </WrapperContainer>
  );
};

export default WithdrawHistory;

const styles = StyleSheet.create({
  priceStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.medium,
    color: colors.themeColor,
    textTransform: 'capitalize',
  },
  textStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.medium,
    color: colors.whiteColor,
    textTransform: 'capitalize',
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
  modalStyle: {
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(moderateScale(32)),
    // height: moderateScale(500),
  },
});
