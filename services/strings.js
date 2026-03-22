const Strings = {
  appName: "Story Time Owls",
  packageName: "com.hmr.hearmeread",
  HomePageScreenName: "HomeScreen", //HomeScreen, ParentHome
  WelcomePageScreenName: "Welcome",
  welcomeMessage: "Welcome to Story Time Owls App!",
  invitation: {
    invitePart1: "Invitation from ",
    invitePart2: " and the Storytime Owls App ",
    invitePart3: "Invitation from Storytime Owls App",
    inviteSuccessful: "Invitation sent successfully",
    alert: {
      somethingWrong: "Something went wrong",
      emailEmpty: "Please Enter Email",
      invalidEmail: "Invalid Email: Please Enter Correct Email",
      emailExist: "This Reader is already connected reader",
      nameError: "Please Enter Full Name",
      nameErr: "Please enter a valid full name. Only letters, apostrophes, and spaces are allowed (e.g.- D’Juan Wick).",
      nickNameError: "Please Enter Nick Name",
      nickNameErr: "Please enter a valid nick name. Only letters, apostrophes, and spaces are allowed.",
      familyNameError: "Please Enter Family Name",
      familyNameErr: "Please enter a valid family name. Only letters, apostrophes, and spaces are allowed (e.g.- John’s Family).",
      contactError: "Please enter a valid contact number",
      imageError: "Please select a family image.",
      pinError: "Please Enter 6 Digit Numeric PIN",
    },
  },
  subscription: {
    unsubscribeQues: "Do you really want to Unsubscribe?",
    unsubscribed:
      "You Were Unsubscribed Successfully and will not be charged in the next cycle",
    upgradeProduct: "Your monthly plan will be upgraded immediately. Yearly billing will start today, with unused time automatically adjusted.",
    downgradeProduct: "Your yearly access stays active until it ends. Monthly billing will start afterward.",
  },
  login: {
    title: "Login",
    usernamePlaceholder: "Enter your username",
    passwordPlaceholder: "Enter your password",
    button: "Sign In",
  },
  errors: {
    networkError: "Network error. Please try again later.",
    invalidCredentials: "Invalid username or password.",
    unsubscribe: "Not Able to Unsubscribe! Contact Support",
    pageLoad: "Couldn't load page",
  },

  // SCREEN NAMES AND TITLES
  welcome: {
    title: `Welcome to\nStorytime Owls`,
    content_title: `Family storytime, wherever you are`,
    items: [
      `Stories for multiple children by unlimited readers.`,
      `Creates lasting family memories through personalized stories.`,
      `Easy for kids, grandparents, and busy parents.`,
      `Private, safe, and parent-approved.`,
    ],
  },
  userType: {
    title: `Select User Type`,
    family: {
      title: `Create your family account\nand get started`,
    },
    guest: {
      title: `Become a Guest Reader:\n*Use an invitation code, or\nBuy a gift for a family`,
    },
  },
  signUp: {
    title: `Welcome To Storytime Owls`,
    subtitle: `Enter your details to continue with the app`,
  },
  guestSignUp: {
    title: `Welcome To Storytime Owls`,
    subtitle: `Please type the full email address associated\nto the gift code below`,
  },
  signIn: {
    title: `Welcome To Storytime Owls`,
    subtitle: `Enter your details to Log in`,
    emailLabel: `Enter your email*`,
    passwordLabel: `Enter password*`,
  },
  selectSubscription: {
    title1: `Select Subscription`,
    title2: `Or Redeem Gift Code`,
    titleModal1: `Select Subscription\nOr Redeem Gift Code`,
    titleModal2: ``,
    description: [
      {
        title: `One Subscription For The Whole Family`,
        description: `Stories for multiple children by unlimited readers`,
      },
      {
        title: `Access To All Stories`,
        description: `Enjoy every story, as often as you like`,
      },
      {
        title: `More Than a Story A Connection`,
        description: `Unlimited recordings, every story made personal`,
      },
    ],
  },
  // Used for Subscription only, not for Gift plans.
  purchaseDetails: {
    title: `Purchase Details`,
    description: [
      {
        title: `One Plan for the Whole Family`,
        description: `Stories for multiple children by unlimited readers`,
      },
      {
        title: `Access To All Stories`,
        description: `Enjoy every story, as often as you like`,
      },
      {
        title: `More Than a Story A Connection`,
        description: `Unlimited Recordings, Every Story Made Personal`,
      },
    ],
   // plan_title: `The Family Receiving the Gift Will Receive:`,
  },
  giftCode: {
    title: `Let's Confirm It's You`,
    subtitle: `Enter the email address where you received the gift code. (We gave you a hint!)`,
    error: `This Gift code is invalid or already redeemed. Please enter valid gift code`,
  },
  parentalGateway: {
    title: `Parental Gate`,
    subtitle: `Please enter the parental pin to\nconfirm the purchase.`,
    input: `Enter the parental pin`,
  },
  //responsePage
  congratulations: {
    title: `Congratulations!`,
    subtitle: `Let’s set up your family now.`,
    buttonText: `Set Up Family`,
  },
  giftThankYou: {
    title: `Thank you\nfor Purchasing`,
    subtitle: `Now share the recipient's email for\nsharing the code.`,
  },
  editShareGift: {
    title1: `Thank you`,
    title2: `for Purchasing`,
  },
   ChildProfile: {
    title1: `Add Child Profile`,
    title2: `Edit Child Profile`,
  }, 


  //notification messages
  notification_msg: {
    success_signup: `You have successfuly signed up.`,
    success_signin: `You have successfuly signed in.`,
    BecameAdmin: `You have successfully become an admin.`,
    signup_error: `Some error occurred during login. Please contact our support.`,
    wrong_credentials: `Wrong Credentilals. Please verify Yourself with us.`,
    network_error: `No internet connection! Please check you have active internet connection.`,
    global_error: `Something went wrong. Please contact our support.`,
    subscription: {
      no_data: `No data received from subscription service.`,
      no_response_from_server: `No response from server.`,
      unexpected_error: `Unexpected error occurred while fetching subscriptions.`,
      api_error: `Subscription service returned an error. Please try again later.`,
    },
    forgotPassword: {
      success: `A 4 digit pin has been sent to your Email address`,
      no_user: `No such user`,
      no_user_subtitle: `Please verify your email before retrying`,
      pwd_updated: `Your password has been updated successfully`,
    },
    authenticationCode: {
      success: `Code matched successfully.`,
      error: `Please enter correct PIN.`,
      mismatch_code: `You have entered a incorrect code, please check email.`,
    },
    inviteGiftCode: {
      success: `Code matched successfully.`,
      error: `Code didn't match. Please enter the correct code.`,
      no_match: `The email address does not match.`,
      accept: `You have successfully accepted the invitation.`,
      forgotCode: `Code has been to your registered email.`,
    },
  },

  //Used for Gift plan screens only
  buyGiftScreen: {
    title: "Guest Reader",
    NoGifts: {
      msg: "You do not have any gift right now.",
    },
    sendGift: {
      title: `Send a gift to a family and become\na guest reader.`,
    },
    receiveGift: {
      title: `Have you received a Guest Reader\nInvitation?`,
      subtitle: `Enter your invitation code here:`,
    },
    selectYourGift: {
      title: `Select your gift`,
      description_title: `The Family Receiving the Gift Will Receive:`,
      description: [
        {
          title: `One Plan for the Whole Family`,
          description: `Stories for multiple children by unlimited readers`,
        },
        {
          title: `Access To All Stories`,
          description: `Enjoy every story, as often as you like`,
        },
        {
          title: `More Than a Story A Connection`,
          description: `Unlimited Recordings, Every Story Made Personal`,
        },
      ],
    },
    selectGift: {
      newFamilyTitle: "Purchase A  Gift For A Family",
      connFamilyTitle: "Purchase A  Gift For The Family",
    },
    purchaseDetails: {
      title: `Gift Purchase Details`,
      description: [
        {
          title: `One Plan for the Whole Family`,
          description: `Stories for multiple children by unlimited readers`,
        },
        {
          title: `Access To All Stories`,
          description: `Enjoy every story, as often as you like`,
        },
        {
          title: `More Than a Story A Connection`,
          description: `Unlimited Recordings, Every Story Made Personal`,
        },
      ],
    },
    giftCodeSent: {
      title: `Gift Code Sent`,
      subtitle: `Your gift code has been sent to\nthe provided email.`,
    },
    verifyEmail: {
      title: `Welcome to Storytime Owls`,
      subtitle: `Enter the email address where you received\nyour reader invitation. (We gave you a hint!)`,
      signInLabel: `Email address`,
    },
    forgotCode: {
      title: `Forgot Code`,
      subtitle: `Enter the email address the reader invitation code was sent to.`,
      signInLabel: `Enter your email`,
    },
    giftSubscription: {
      title: "Gifts",
      title4: "Buy Gifts",
      title2: "Share Family Info",
      title3: "Edit Family Info",
      giftPart1: "Gift Subscriptions from ",
      giftPart2: " for the Storytime Owls App ",
      buyGift: "You can buy gifts for friends and family.",
      redemptionSuccessful: "Gift Subscriptions code sent successfully",
      giftActivated: "Your gift has been activated successfully.",
      giftRedeemed: "Gift code redeemed successfully. Your new plan will be activated once your current subscription expires.",
      unredeemedCode:
        "You have already gifted a subscription to this user. Please gift to someone else",
      redemptionGiftOverSubscription:
        "You are already a subscribed user. Do you still wanna redeem this gift?",
      redemptionGiftOverSubscriptionCancel: 
        "You are already a subscribed user. Do you still want to redeem this gift before cancelling your subscription?",
      redemptionGiftOverGift:
        "You have an existing gift. Do you still want to accept this new gift before your existing gift expires?",
      alert: {
        somethingWrong: "Something went wrong",
        emailEmpty: "Please Enter EMail",
        invalidEmail: "Invalid Email: Please Enter Correct EMail",
        emailExist: "This Reader is already connected reader",
        nameError: "Please Enter Name",
        contactError: "Please Enter Correct Contact Number",
      },
      infoModal: [
        "If any gifts have been purchased for you by someone, they will be displayed here.",
        "Also you can purchase a gift for your connected families.",
      ],
    },
  },
  forgotPassword: {
    title: `Forgot Password`,
    subtitle: `Enter your email associated to this\napp to get an authentication code`,
    signInLabel: `Enter your email*`,
  },
  authenticationCode: {
    title: `Authentication Code`,
    subtitle: `Enter 4 digit code we have shared\nin your email`,
    signInLabel: `Type code`,
  },
  createNewPassword: {
    title: `Create New Password`,
    subtitle: `Type your new password here`,
    newPasswordTitle: `New password*`,
    confirmPasswordTitle: `Confirm password*`,
  },
  changePassword: {
    title: "Change Password",
    subtitle: "Enter your previous password and create a new one",
    previousPasswordLabel: "Previous password*",
    newPasswordLabel: "New password*", 
    confirmPasswordLabel: "Confirm password*",
    previousPasswordPlaceholder: "Enter your previous password",
    newPasswordPlaceholder: "Enter your password",
    confirmPasswordPlaceholder: "Confirm your password",
    passwordRequirementsTitle: "Password Requirements",
    requirement1: "At least 6 characters long",
    requirement2: "A-Z, a-z, 0-9 and special character.",
    saveButton: "Save",
    validatingButton: "Validating...",
    errors: {
      previousPasswordRequired: "Previous password is required.",
      passwordRequired: "Your password is required.",
      passwordMinLength: "Password must be at least 6 characters long.",
      passwordUppercase: "Password must contain at least one uppercase letter (A-Z).",
      passwordLowercase: "Password must contain at least one lowercase letter (a-z).",
      passwordNumber: "Password must contain at least one number (0-9).",
      passwordSpecial: "Password must contain at least one special character (!@#$%^&*(), etc.).",
      confirmPasswordRequired: "Please confirm your password.",
      passwordsDoNotMatch: "Passwords do not match.",
      incorrectPreviousPassword: "Incorrect previous password. Please try again.",
    },
    success: {
      title: "Success",
      message: "Password changed successfully!",
    },
    error: {
      title: "ERROR",
      message: "Failed to change password. Please try again.",
    },
  },
  pinSetup: {
    title: `Protect Your Child’s Storytime!`,
    subtitle: `Set a 6-digit PIN to lock app settings.\nYou’ll need this to:`,
    description: [
      "Exit child from view",
      "Change family permissions",
      "Manage subscriptions and gifts",
    ],
    subtitle2: `Make it memorable! (e.g., birthday or\nlucky number)`,
    label1: `Set your parental pin`,
    placeholder1: `Type your pin`,
    label2: `6 digit number`,
    buttonText1: `Continue family set up`,
    buttonText2: `Set up the family later?`,
  },
  addFamilyDetails: {
    title: `Enter Your Family Details`,
    label1: `Family Display Name*`,
    placeholder1: `Type your family name`,
    addText: `Add your children`,
    buttonText: `Continue`,
  },
  addFamilyDetailsBottomSheet: {
    title: `Add Child’s Image`,
    subtitle: `Predefined Avatars`,
    subtitle1: `Take or upload photo`,
  },
  familyDetails: {
    title: `Your Family Details`,
    label1: `Family name`,
    label2: `Child name`,
    addText: `Age`,
    buttonText: `Edit Details`,
    buttonText1: `Move To Home`,
  },
  homeScreen: {
    familySetup: "You have created a family but have not created your children's\nprofiles. Would you like help getting started?",
    infoModal: {
      desc: [
        "The family admin can create and manage child and guest reader profiles, as well as edit the family profile.",
        "Users can purchase gifts for connected families, as well as for families not using the app.",
        "Provides the child with access to their personalized library of books. This option is only visible to the Parent Admin, who can grant or revoke the child's access.",
        "Record books for children, manage incoming read requests for each child, and allow family admins to oversee outgoing read requests individually.",
        "Parents and guest readers can view books available to their connected families. The interface displays which children have received recorded books. Readers can add new recordings for children within their family connections.",
      ],
      guestDesc:[
        "The family admin can create and manage child and guest reader profiles, as well as edit the family profile.",
        "Users can purchase gifts for connected families, as well as for families not using the app.",
        "Provides the child with access to their personalized library of books.",
        "Record books for children, manage incoming read requests for each child, and allow family admins to oversee outgoing read requests individually.",
        "Parents and guest readers can view books available to their connected families. The interface displays which children have received recorded books. Readers can add new recordings for children within their family connections.",
      ],
      maxRecordingTime: "Maximum page recording is 45 seconds.",
      desc2:
        "Start recording of story text & personal content. Pressing record will overwrite an existing recording.",
      desc3: "Play recording",
      desc4: "Return to Home",
      desc5: "Return to coverpage",
      desc6: "Go to previous page",
      desc7: "Go to next page",
    },
    text1: "Families",
    text2: "Gifts",
    text3: "Childs View",
    text4: "Recording Studio",
    text5: "Book Shelves",
    giftModal:{
        title: "Gift Received",
        desc: "You have a pending gift. Would you like to accept it?",
      }
  },
  bookShelves: {
    head: "Bookshelves",
    booklist: {
      head1: "My Family",
    },
    title1: "Family Connections",
    infoModal: [
      "Select a book to view or add to the recording studio.",
      "Image under the books represent that you have recorded a book for the specific child.",
    ],
    search: {
      title: "Search result",
    },
    requestMsg:  "Click 'Record' to start recording",
  },
  downloadModal: {
    title: "Download Required",
    description:
      "This book needs to be downloaded before you can read or record it. Don’t worry—it won’t take long!",
  },
 familyDetailsFlow: {
  familyDetails: {
  title: "Families",
  title1: "Edit Reader Profile",
  text1: "My Family Tree",
  text11: "Profiles",
  text2: "Reader",
  text22: "Invitations",
  text3: "Connected",
  text33: "Families",
  text4: "Setup Family",
  text5: "Edit Family Profile",
  text6: "To explore all features of Storytime",
  text7: "setup your own family",
  text8: "No Connected Family",
  text9: "Please join other family by accepting reader invite",
  text09: "Please create family or join other family by accepting invite.",
  text10: "Set Family PIN",
  text12: "You've created a family, but your family PIN is not set yet. Please create it before adding a child.",
  infoModal:{
  screen1:[
    "Family Admin can manage their personal family's profile.",
    "Family Admin can create and manage children and guest reader profiles.",
  ],
  screen2:[
    "Accept invitations to be a Guest Reader.",
    "Family admin can invite Guest Readers and manage pending outgoing invitations.",
  ],
  screen3:[
    "Information about connected families will be displayed here. Users also have the option to delete a family.",
  ],
},
 },
 familyProfile: {
    title: "Edit Family Profile"
   },
 readerInvitation: {
   title: "Invite Reader",
   bottomMsg: "Want to add more guest readers",
   bottomMsg2: "to your family?"
 },
 familyConnections: {
   title: "Connected families"
 }
},
recordingStudio: {
  head: "Recording Studio",
  infoModal: [
    "Make the recording personal by using the child’s name and sharing things about yourself.",
    "Engage them in the story by sharing things you see in the illustrations and asking them what they like best.",
    "Example: Sophia, look at the red apple on the tree, it looks delicious. Do you like apples as much as I do?",
  ],  
  noRecordingMsg: " Right now you don't have any book in the recording studio !",
  noRecordingMsgReader: " Right now you don't have any book in the recording studio! Go to your bookshelf and select a book to record.",
 },
guestUser: {
    successModal: {
    title: "Success!",
    description:
      "Do you want to subscribe to\naccess all books ?",
  },
 },
 deleteAccount: {
 title : "Delete account",
 description: "Do you really want to delete your\naccount ? All your requests, recordings\nand subscription will be deleted\npermanently.",
 title2: "Change Family Admin",
 adminChangeDesc: "Would you like to assign family admin rights to other family members?  " +
        "\n" +
        "- Click NO to continue with delete account. " +
        "\n" +
        "- Click YES to proceed with assigning a new admin. " +
        "\n" +
        "NOTE:  After the new admin is assigned, navigate back to Settings -> Delete Account to finish the account deletion.",
 }
};

export default Strings;
