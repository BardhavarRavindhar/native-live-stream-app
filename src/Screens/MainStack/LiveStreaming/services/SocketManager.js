import {io} from 'socket.io-client';
import {SOCKET_IO_URL} from '@env';
class SocketManager {
  constructor() {
    //this.socket = io.connect('http://192.168.1.7:8002');
    // this.socket = io.connect('https://api-fi-erp.fiellements.com');
    // this.socket.on('connect', () => console.log('Connected to server'));
    this.socket = null;
    this.initSocket();
  }

  initSocket() {
    this.socket = io(SOCKET_IO_URL, {
      reconnection: true, // Enable reconnection
      reconnectionAttempts: 5, // Number of attempts before giving up
      reconnectionDelay: 1000, // Initial delay before retrying connection
      reconnectionDelayMax: 5000, // Maximum delay between retries
    });
    // Handle socket connection events
    this.socket.on('connect', () =>
      console.log(`Connected to server from socket ${this.socket.id}`),
    );
    // this.socket.on('disconnect', reason =>
    //   console.log(`Disconnected: ${reason}`),
    // );
    // this.socket.on('reconnect_attempt', () =>
    //   console.log('Attempting to reconnect...'),
    // );
    this.socket.on('error', error => console.log(`Socket error: ${error}`));
  }

  // connectSocket() {
  //   this.socket.on('connect', () => console.log('Connected to server'));
  // }

  // Manually reconnect the socket

  socketIdRetrieve() {
    console.log('ID', this.socket.id);

    return this.socket.id;
  }
  reconnectSocket() {
    if (this.socket) {
      console.log('Reconnecting socket...');
      this.socket.connect();
    }
  }

  // Manually disconnect the socket
  disconnectSocket() {
    if (this.socket) {
      console.log('Disconnecting socket...');
      this.socket.disconnect();
    }
  }

  // Check if socket is connected
  isConnected() {
    return this.socket && this.socket.connected;
  }

  // <==== Main Room Sockets ====>

  initialConnection(userId) {
    this.socket.emit('init-connect', userId);
  }

  onInitialConnection(cb) {
    this.socket.on('init-list', cb);
  }

  createMainRoom(mainRoom, artistId, isBrowser) {
    this.socket.emit('createMainRoom', mainRoom, artistId, isBrowser);
  }

  alreadyCreateMainRoom(cb) {
    this.socket.on('already-in-main-room', cb);
  }

  ongoLiveRoom(roomName, isAudio, isFlip) {
    this.socket.emit('goLiveRoom', roomName, isAudio, isFlip);
  }

  onUpdategoLive(cb) {
    this.socket.on('updategoLive', cb);
  }

  mainRoomCreated(cb) {
    this.socket.on('main-room-created', cb);
  }

  onBackPressOnLive(liveRoom) {
    this.socket.emit('backPressOnLive', {liveRoom});
  }
  //<------------------------>

  joinMainRoom(userName, mainRoom, partId) {
    this.socket.emit('join-main-room', {userName, roomName: mainRoom, partId});
  }

  newUserJoinedInMainRoom(cb) {
    this.socket.on('newUserJoined', cb);
  }

  onUpdatedUserList(cb) {
    this.socket.on('update-user-list', cb);
  }

  requestForMainRoomUserList(roomName) {
    this.socket.emit('to-get-mainuser- list', {liveRoom: roomName});
  }

  responseForMainRoomUserList(cb) {
    this.socket.on('get-mainuser-list', cb);
  }

  onSendEmoji(emjType, roomName) {
    this.socket.emit('emoji-send', {emjType, roomName});
  }

  onSendedEmoji(cb) {
    this.socket.on('sended-emoji', cb);
  }
  //<--------------------------->

  onArtistDisconnect(roomName) {
    this.socket.emit('artist-disconnect', {roomName});
  }

  onArtistAllDisconnect(cb) {
    this.socket.on('disconnect-all-artist', cb);
  }

  onArtistDisconnected(cb) {
    this.socket.on('artist-disconnected', cb);
  }

  onArtistLeaveMainRoom(cb) {
    this.socket.on('artistLeaveMainRoom', cb);
  }
  // <==== End Of Main Room Sockets ====>

  // <=====Main Room Live Stream Peer Sockets====>

  // sendOffer(userId, offer) {
  //   this.socket.emit('offer', {userId, offer});
  // }

  receviedOffer(cb) {
    this.socket.on('offer', cb);
  }

  sendAnswer(creatorId, answer, mainRoom) {
    this.socket.emit('answer', {creatorId, answer, liveRoom: mainRoom});
  }

  // receviedAnswer(cb) {
  //   this.socket.on('answer', cb);
  // }

  sendIceCandidate(userId, candidate, mainRoom, canType) {
    this.socket.emit('ice-candidate', {
      userId,
      candidate,
      liveRoom: mainRoom,
      canType,
    });
  }

  receviedIceCandidate(cb) {
    this.socket.on('ice-candidate', cb);
  }

  // <=====End Of Main Room Live Stream Peer Sockets====>

  // <==== SubRoom Sockets ====>

  // <------------------>
  onCreateSubRoom(roomName, seatNumber, userId) {
    this.socket.emit('create-sub-room', {roomName, seatNumber, userId});
  }

  onUpdatedSubRoomUserList(cb) {
    this.socket.on('update-sub-room', cb);
  }

  onSubRoomError(cb) {
    this.socket.on('sub-room-error', cb);
  }

  //<----------------------->

  onInviteUserToSubRoom(
    roomName,
    userName,
    userId,
    seatNumber,
    routeData,
    browserId,
    nativeId,
  ) {
    this.socket.emit('invite-user-to-sub-room', {
      roomName,
      userName,
      userId,
      seatNumber,
      tcType: routeData.tcType,
      eventTime: routeData.eventTime,
      scheduleDate: routeData.scheduleDate,
      mainLiveRoom: routeData.mainRoom,
      host: routeData.host,
      contentId: routeData.contentId,
      browserId,
      nativeId,
    });
  }

  onSendSubRoomInvitation(cb) {
    this.socket.on('sub-room-invitation', cb);
  }

  onInvitedError(cb) {
    this.socket.on('invited-error', cb);
  }

  //<----------------------->

  onJoinSubRoom(roomName, seatNumber, mainRoom, browserId, nativeId, userName) {
    this.socket.emit('join-sub-room', {
      roomName,
      seatNumber,
      liveRoom: mainRoom,
      browserId,
      nativeId,
      userName,
    });
  }

  onNewUserJoined(cb) {
    this.socket.on('new-user-joined', cb);
  }

  onSubRoomJoinError(cb) {
    this.socket.on('sub-room-not-found', cb);
  }

  //<------------------------>

  onStartStream(
    roomName,
    userId,
    isAudio,
    isVideo,
    isStreamStarted,
    seatNumber,
  ) {
    this.socket.emit('start-stream', {
      roomName,
      userId,
      isAudio,
      isVideo,
      isStreamStarted,
      seatNumber,
    });
  }

  onStreamStarted(cb) {
    this.socket.on('stream-started', cb);
  }

  //<----------------------------->

  onToggleVideo(roomName, userId, isVideo, seatNumber) {
    this.socket.emit('toggle-video', {
      roomName,
      userId,
      isVideo,
      seatNumber,
    });
  }

  onToggleVideoMedia(cb) {
    this.socket.on('toggle-video-media', cb);
  }

  //<------------------------------>

  onToggleAudio(roomName, userId, isAudio, seatNumber) {
    this.socket.emit('toggle-audio', {roomName, userId, isAudio, seatNumber});
  }

  onToggleAudioMedia(cb) {
    this.socket.on('toggle-audio-media', cb);
  }

  //<------------------------------->

  onSwitchCamera(roomName, userId, seatNumber) {
    this.socket.emit('switch-camera', {roomName, userId, seatNumber});
  }

  onChangedEvent(status) {
    this.socket.emit('event-changed', {status});
  }

  handleChangedEvent(cb) {
    this.socket.on('eventchanged', cb);
  }

  onCameraSwitched(cb) {
    this.socket.on('camera-switched', cb);
  }

  //<-------------------------------->

  onLeaveHostSubRoom(roomName, userId) {
    this.socket.emit('on-host-leave-sub-room', {roomName, userId});
  }

  onHostLeaveSubRoom(cb) {
    this.socket.on('hostLeaveSubRoom', cb);
  }

  sendRequestToGetUsers() {
    this.socket.emit('get-all-users');
  }

  getAllUsersForInvite(cb) {
    this.socket.on('all-users', cb);
  }

  onLeavedHostSubRoomCB(cb) {
    this.socket.on('remove-all-users-from-subRoom', cb);
  }

  onLeaveSubRoom(roomName, userId) {
    this.socket.emit('leave-sub-room', {roomName, userId});
  }

  onUserLeftSubRoom(cb) {
    this.socket.on('user-left-from-subroom', cb);
  }

  onUserLeaved(cb) {
    this.socket.on('user-leaved', cb);
  }

  //<-------------------------------->

  onRemoveFromSubRoom(roomName, userId) {
    this.socket.emit('remove-from-sub-room', {roomName, userId});
  }

  onUserRemovedFromSubRoom(cb) {
    this.socket.on('user-removed-from-sub-room', cb);
  }

  onUserRemoved(cb) {
    this.socket.on('user-removed', cb);
  }

  // <==== End Of SubRoom Sockets ====>

  // <==== SubRoom Peer Connection Sockets ====>

  onSendIceCandidate(candidate, userId, subRoom, liveRoom) {
    this.socket.emit('send-ice-candidate', {
      candidate,
      userId,
      subRoom,
      liveRoom,
    });
  }

  onReceiveIceCandidate(cb) {
    this.socket.on('receive-ice-candidate', cb);
  }

  onSendOffer(offer, joinnerId, senderId, senderSeatNumber, subRoom, liveRoom) {
    this.socket.emit('send-offer', {
      offer,
      joinnerId,
      senderId,
      senderSeatNumber,
      subRoom,
      liveRoom,
    });
  }

  onReceiveOffer(cb) {
    this.socket.on('receive-offer', cb);
  }

  onSendAnswer(answer, creatorId, liveRoom, subRoom) {
    this.socket.emit('send-answer', {answer, creatorId, liveRoom, subRoom});
  }

  onReceiveAnswer(cb) {
    this.socket.on('receive-answer', cb);
  }

  onBackPressDisconnectUser(roomName, userId) {
    this.socket.emit('onback-pressed', {roomName, userId});
  }
  //<====== End Of SubRoom Peer Connection Sockets =====>
  //<====== PAST MAIN ROOM CREATE ====>
  // createPastMainRoom(pastRoom, roomCreatorId) {
  //   this.socket.emit('create-past-live-main-room', pastRoom, roomCreatorId);
  // }

  // joinPastMainRoom(userName, pastRoom) {
  //   this.socket.emit('join-past-live-main-room', {userName, roomName: pastRoom});
  // }

  // newUserJoinedInPastMainRoom(cb) {
  //   this.socket.on('in-past-room-new-user-joined', cb);
  // }

  //<===== END =====>
  //<===== PAST SUB ROOM CREATE =====>
  onCreatePastSubRoom(userName, roomName, seatNumber, userId) {
    this.socket.emit('create-past-sub-room', {
      userName,
      roomName,
      seatNumber,
      userId,
    });
  }

  onUpdatedPastSubRoomUserList(cb) {
    this.socket.on('past-update-sub-room', cb);
  }

  // onUpdatedPastUserList(cb) {
  //   this.socket.on('past-update-user-list', cb);
  // }

  // alreadyCreatePastMainRoom(cb) {
  //   this.socket.on('already-in-past-main-room', cb);
  // }

  // pastMainRoomCreated(cb) {
  //   this.socket.on('past-main-room-created', cb);
  // }

  invitedPastList(cb) {
    this.socket.on('invited-past-list', cb);
  }

  // onPastSubRoomError(cb) {
  //   this.socket.on('past-sub-room-error', cb);
  // }

  onInviteUserToPastSubRoom(roomName, userId, seatNumber, stream, ticketType) {
    this.socket.emit('invite-past-sub-room', {
      roomName,
      userId,
      seatNumber,
      stream,
      ticketType,
    });
  }

  onSendPastSubRoomInvitation(cb) {
    this.socket.on('past-sub-room-invitation', cb);
  }

  // onInvitedPastError(cb) {
  //   this.socket.on('invited-past-error', cb);
  // }

  onJoinPastSubRoom(
    roomName,
    seatNumber,
    userName,
    roomCreatorUserId,
    roomCreatorSocketId,
  ) {
    this.socket.emit('join-past-sub-room', {
      roomName,
      seatNumber,
      userName,
      roomCreatorUserId,
      roomCreatorSocketId,
    });
  }

  onNewUserJoinedPast(cb) {
    this.socket.on('new-user-joined-past-sub-room', cb);
  }

  onPastSubRoomJoinError(cb) {
    this.socket.on('past-sub-room-not-found', cb);
  }

  //<------------------------>

  onStartStreamPast(
    roomName,
    userId,
    isAudio,
    isVideo,
    isStreamStarted,
    seatNumber,
  ) {
    this.socket.emit('start-stream-past', {
      roomName,
      userId,
      isAudio,
      isVideo,
      isStreamStarted,
      seatNumber,
    });
  }

  onStreamStartedPast(cb) {
    this.socket.on('stream-started-past', cb);
  }

  //<----------------------------->

  onToggleVideoPast(roomName, userId, isVideo, seatNumber) {
    this.socket.emit('toggle-video-past', {
      roomName,
      userId,
      isVideo,
      seatNumber,
    });
  }

  onToggleVideoMediaPast(cb) {
    this.socket.on('toggle-video-media-past', cb);
  }

  //<------------------------------>

  onToggleAudioPast(roomName, userId, isAudio, seatNumber) {
    this.socket.emit('toggle-audio-past', {
      roomName,
      userId,
      isAudio,
      seatNumber,
    });
  }

  onToggleAudioMediaPast(cb) {
    this.socket.on('toggle-audio-media-past', cb);
  }

  //<------------------------------->

  onSwitchCameraPast(roomName, userId, seatNumber) {
    this.socket.emit('switch-camera-past', {roomName, userId, seatNumber});
  }

  onCameraSwitchedPast(cb) {
    this.socket.on('camera-switched-past', cb);
  }

  //<-------------------------------->

  onLeaveSubRoomPast(roomName, userId) {
    this.socket.emit('leave-past-sub-room', {roomName, userId});
  }

  onUserLeftSubRoomPast(cb) {
    this.socket.on('user-left-from-past-subroom', cb);
  }

  onUserLeavedPast(cb) {
    this.socket.on('user-leaved-past-subroom', cb);
  }

  onHostLeave(cb) {
    this.socket.on('host-leave-sub-room', cb);
  }

  //<-------------------------------->

  onRemoveFromPastSubRoom(roomName, userId) {
    this.socket.emit('remove-from-past-sub-room', {roomName, userId});
  }

  onUserRemovedFromPastSubRoom(cb) {
    this.socket.on('user-removed-from-past-sub-room', cb);
  }

  onUserRemovedPast(cb) {
    this.socket.on('user-removed-past-subroom', cb);
  }

  onPastSendOffer(
    offer,
    joinnerId,
    senderId,
    senderSeatNumber,
    subRoom,
    liveRoom,
  ) {
    this.socket.emit('past-send-offer', {
      offer,
      joinnerId,
      senderId,
      senderSeatNumber,
      subRoom,
      liveRoom,
    });
  }

  onPastReceiveOffer(cb) {
    this.socket.on('past-receive-offer', cb);
  }

  onPastSendAnswer(answer, creatorId, liveRoom, subRoom) {
    this.socket.emit('past-send-answer', {
      answer,
      creatorId,
      liveRoom,
      subRoom,
    });
  }

  onPastReceiveAnswer(cb) {
    this.socket.on('past-receive-answer', cb);
  }

  onPastSendIceCandidate(candidate, userId, subRoom, liveRoom) {
    this.socket.emit('past-send-ice-candidate', {
      candidate,
      userId,
      subRoom,
      liveRoom,
    });
  }

  onPastReceiveIceCandidate(cb) {
    this.socket.on('past-receive-ice-candidate', cb);
  }
}

const socketManager = new SocketManager();

export default socketManager;
