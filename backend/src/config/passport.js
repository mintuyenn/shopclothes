import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/userModel.js";
import { env } from "./env.js";

if (env.googleClientId && env.googleClientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.googleClientId,
        clientSecret: env.googleClientSecret,
        callbackURL: `${env.backendUrl}/api/auth/google/callback`,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails[0].value;
          const googleId = profile.id;
          const photo = profile.photos[0]?.value;

          let user = await User.findOne({ email });

          if (user) {
            if (!user.googleId) {
              user.googleId = googleId;
              if (!user.avatar) user.avatar = photo;
              await user.save();
            }
            return done(null, user);
          }

          const newUser = new User({
            fullName: profile.displayName,
            email,
            googleId,
            avatar: photo,
            username:
              email.split("@")[0] + "_" + Math.floor(Math.random() * 1000),
          });

          await newUser.save();
          return done(null, newUser);
        } catch (err) {
          return done(err, null);
        }
      },
    ),
  );
}

// Serialize & Deserialize User (để lưu vào session nếu dùng session, hoặc bỏ qua nếu dùng JWT)
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});
