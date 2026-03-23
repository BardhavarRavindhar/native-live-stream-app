import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import HoriZontalLine from '../Line/HoriZontalLine';
import axiosInstance from '../../../../../utils/axiosInstance';
import {useSelector} from 'react-redux';

const PastInvitedModal = ({
  isVisible,
  onInvited,
  userList,
  userInSubRooms,
  onBack,
}) => {
  const userData = useSelector(state => state.auth.userData);

  const [followerList, setFollowerList] = useState([]);

  const getFollowersList = useCallback(() => {
    axiosInstance
      .get(`user/getAllFollowerWithFollowing?userId=${userData?.data?._id}`)
      .then(res => {
        if (res.data.status) {
          const result = res.data.data.data;
          setFollowerList(result);
        }
      })
      .catch(error => {
        console.log('e', error);
      });
  }, [userData?.data?._id]);

  useEffect(() => {
    getFollowersList();
  }, [getFollowersList]);

  const renderItem = ({item}) => {
    const followUser =
      userList &&
      userList.length > 0 &&
      userList.find(user => user?.userId === item?.commonUserDetails?._id);

    const activeUser =
      followUser &&
      userList &&
      userList.length > 0 &&
      userList.find(user => user?.initialId === followUser?.initialId);

    const InSubRoomUser =
      userInSubRooms &&
      userInSubRooms.length > 0 &&
      userInSubRooms.some(user => user?.userSocketId === followUser?.initialId);

    if (!activeUser || InSubRoomUser) {
      return null;
    }

    return (
      <>
        <View style={styles.btnContainer}>
          <Text style={styles.name}>{item?.commonUserDetails?.name}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => onInvited(followUser?.initialId)}>
            <Text style={styles.text}>Invite</Text>
          </TouchableOpacity>
        </View>
        <HoriZontalLine containerStyle={styles.line} />
      </>
    );
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onBack}>
      <TouchableWithoutFeedback onPress={onBack}>
        <View style={styles.modalContainer}>
          <TouchableWithoutFeedback>
            <View style={styles.contentContainer}>
              <HoriZontalLine containerStyle={styles.dash} />
              <Text style={styles.heading}>Invite Your Friends</Text>
              <FlatList
                data={followerList.length > 0 && followerList}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default PastInvitedModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: '100%',
    height: 400,
    backgroundColor: 'white',
  },
  dash: {
    width: 50,
    height: 2,
    backgroundColor: 'gold',
    alignSelf: 'center',
    borderRadius: 1,
    marginBottom: 10,
  },
  heading: {
    textAlign: 'center',
    fontSize: 16,
    color: '#000',
    fontWeight: '900',
    marginBottom: 10,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: 'gold',
    borderRadius: 5,
  },
  name: {
    fontSize: 14,
    color: '#000',
    fontWeight: '700',
  },
  text: {
    fontSize: 13,
    color: '#000',
    fontWeight: '600',
  },
  line: {
    width: '100%',
    height: 2,
    backgroundColor: 'lightgrey',
    borderRadius: 1,
  },
});
