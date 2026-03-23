import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect } from 'react';
import HoriZontalLine from '../Line/HoriZontalLine';
import socketManager from '../../services/SocketManager';

const InviteModal = ({
  isVisible,
  onInvited,
  userList,
  userInSubRooms,
  onBack,
}) => {

  const filteredUserList = userList.filter(
    user => !userInSubRooms.some(subUser => subUser.userSocketId === user.userSocketId)
  );

  useEffect(() => {
    // Listen for sub-room error events from the server
    socketManager.onInvitedError((errorMessage) => {
      Alert.alert('Error', errorMessage); // Display the error message to the user
    });

    // Cleanup on component unmount
    return () => {
      socketManager.socket.off('invited-error');
    };
  }, []);

  const renderItem = ({item}) => (
    <>
      <View style={styles.btnContainer}>
        <Text style={styles.name}>{item.userName}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => onInvited(item.userName, item.userSocketId)}>
          <Text style={styles.text}>Invite</Text>
        </TouchableOpacity>
      </View>
      <HoriZontalLine containerStyle={styles.line} />
    </>
  );

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onBack}>
      <View style={styles.modalContainer}>
        <View style={styles.contentContainer}>
          <HoriZontalLine containerStyle={styles.dash} />
          <Text style={styles.heading}>Invite Your Friends</Text>
          <FlatList
            data={filteredUserList}
            renderItem={renderItem}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </Modal>
  );
};

export default InviteModal;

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
