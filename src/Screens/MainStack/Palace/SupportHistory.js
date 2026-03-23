import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import axiosInstance from '../../../utils/axiosInstance';
import WrapperContainer from '../../../components/WrapperContainer';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import {moderateScale, textScale} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import moment from 'moment';
import Loader from '../../../components/Loader';
import NotFound from '../../../components/NotFound';

const SupportHistory = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const userData = useSelector(state => state.auth.userData);

  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(1);
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [allDataFetched, setAllDataFetched] = useState(false);

  const getWithdrawHistory = async () => {
    if (loading || allDataFetched) return; // Prevent multiple API calls
    setLoading(true);
    try {
      const res = await axiosInstance.get(
        `/user/getSupportByUserID?userId=${userData.data._id}&limit=10&page=${offset}`,
      );
      if (res && res.data) {
        const newHistory = res.data.data.support;
        if (newHistory.length === 0) {
          setAllDataFetched(true); // No more data to fetch
        } else {
          setHistory(prevHistory => [...prevHistory, ...newHistory]);
          setOffset(prevOffset => prevOffset + 1);
        }
      }
    } catch (error) {
      console.log('Error fetching support history', error);
    } finally {
      setLoading(false);
    }
  };

  console.log(history[0]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setOffset(1);
    setHistory([]);
    setAllDataFetched(false); // Reset the flag
    getWithdrawHistory().then(() => setRefreshing(false));
  }, []);

  useEffect(() => {
    if (isFocused) {
      getWithdrawHistory();
    }
  }, [isFocused]);

  const renderFooter = () => (
    <View style={styles.footer}>
      {loading && <ActivityIndicator size="large" color={colors.themeColor} />}
    </View>
  );
  const renderItem = ({item}) => {
    const formattedDate = moment(item.createdAt).format('DD MMMM YYYY, h:mm A');
    return (
      <View>
        <View style={styles.itemContainer}>
          <View style={styles.itemContent}>
            <View style={styles.textContainer}>
              <Text style={styles.textStyle}>Subject: {item?.subject}</Text>
              <Text style={styles.textStyle}>Remark: {item?.remark}</Text>
              <Text style={styles.dateStyle}>{formattedDate}</Text>
            </View>
          </View>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    item?.status === 'Pending'
                      ? colors.gray2
                      : item?.status === 'Inprocess'
                      ? colors.themeColor
                      : colors.green,
                },
              ]}>
              <Text style={styles.textStyle}>{item?.status}</Text>
            </View>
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
            Support History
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
      {loading && !refreshing && history.length === 0 ? (
        <Loader />
      ) : (
        <View style={[styles.listContainer, {marginBottom: moderateScale(65)}]}>
          <FlatList
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            data={history}
            renderItem={renderItem}
            keyExtractor={(item, index) => 'key' + index}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={<NotFound message="No history found" />}
            onEndReached={getWithdrawHistory}
            onEndReachedThreshold={0.5}
          />
        </View>
      )}
    </WrapperContainer>
  );
};

export default SupportHistory;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(12),
  },
  headerText: {
    color: colors.whiteColor,
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(20),
    textTransform: 'capitalize',
    marginBottom: moderateScale(5),
  },
  historyIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listContainer: {
    marginLeft: moderateScale(8),
    marginTop: moderateScale(12),
    flex: 1,
    marginBottom: moderateScale(6),
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(12),
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    marginLeft: moderateScale(12),
    gap: 6,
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
  statusContainer: {
    marginLeft: moderateScale(12),
    gap: 6,
  },
  statusBadge: {
    padding: moderateScale(4),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(12),
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: colors.whiteColor,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
  footer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
});
