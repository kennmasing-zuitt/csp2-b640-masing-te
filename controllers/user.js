const User = require('../models/User');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const mongoose = require('mongoose');
const auth = require('../auth.js');
const { errorHandler } = require('../auth');
const { sendMail } = require('../utils/mailer');
const { welcomeEmail } = require('../utils/emailTemplates');

module.exports.checkEmailExists = (req, res) => {
    if (req.body.email.includes('@')) {
        return User.find({ email: req.body.email })
            .then((result) => {
                if (result.length > 0) {
                    return res.status(409).send({ message: 'Duplicate email found' });
                } else {
                    return res.status(200).send({ message: 'No duplicate email found' });
                }
            })
            .catch((error) => errorHandler(error, req, res));
    } else {
        res.status(400).send({ message: 'Invalid email format' });
    }
};

module.exports.registerUser = (req, res) => {
    if (typeof req.body?.email !== 'string' || !req.body.email.includes('@')) {
        return res.status(400).send({ message: 'Invalid email format' });
    } else if (typeof req.body.mobileNo !== 'string' || req.body.mobileNo.length !== 11) {
        return res.status(400).send({ message: 'Mobile number is invalid' });
    } else if (typeof req.body.password !== 'string' || req.body.password.length < 8) {
        return res.status(400).send({ message: 'Password must be atleast 8 characters long' });
    } else {
        const newUser = new User({
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            mobileNo: req.body.mobileNo,
            password: bcrypt.hashSync(req.body.password, 10),
        });

        return newUser
            .save()
            .then((result) => {
                const welcome = welcomeEmail(result);

                return sendMail(result.email, welcome.subject, welcome.text, welcome.html).then(
                    () =>
                        res.status(201).send({
                            message: 'User registered successfully',
                            user: result,
                        }),
                );
            })
            .catch((error) => errorHandler(error, req, res));
    }
};

module.exports.loginUser = (req, res) => {
    if (req.body.email.includes('@')) {
        return User.findOne({ email: req.body.email })
            .then((result) => {
                if (result === null) {
                    return res.status(404).send({ message: 'No email found' });
                } else {
                    const isPasswordCorrect = bcrypt.compareSync(
                        req.body.password,
                        result.password,
                    );

                    if (isPasswordCorrect) {
                        return res.status(200).send({
                            message: 'User logged in successfully',
                            access: auth.createAccessToken(result),
                        });
                    } else {
                        return res.status(401).send({ message: 'Incorrect email or password' });
                    }
                }
            })
            .catch((error) => errorHandler(error, req, res));
    } else {
        return res.status(400).send({ message: 'Invalid email format' });
    }
};

module.exports.getProfile = (req, res) => {
    return User.findById(req.user.id)
        .then((user) => {
            if (!user) {
                return res.status(404).send({ message: 'User not found' });
            } else {
                user.password = '';
                return res.status(200).send(user);
            }
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.setUserAsAdmin = (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).send({ message: 'Invalid user ID' });
    }

    return User.findById(req.params.id)
        .then((user) => {
            if (!user) {
                return res.status(404).send({ message: 'User not found' });
            }

            if (user.isAdmin) {
                user.password = '';
                return res.status(200).send({ message: 'User is already an admin', user: user });
            }

            user.isAdmin = true;

            return user.save().then((updatedUser) => {
                updatedUser.password = '';
                return res.status(200).send({
                    message: 'User updated as admin successfully',
                    user: updatedUser,
                });
            });
        })
        .catch((error) => errorHandler(error, req, res));
};

module.exports.updatePassword = (req, res) => {
    if (typeof req.body?.newPassword !== 'string' || req.body.newPassword.length < 8) {
        return res.status(400).send({
            message: 'Password must be at least 8 characters long',
        });
    } else {
        const updatedPassword = {
            password: bcrypt.hashSync(req.body.newPassword, 10),
        };

        return User.findByIdAndUpdate(req.user.id, updatedPassword)
            .then((user) => {
                if (user) {
                    return sendMail(
                        user.email,
                        'Your password was changed',
                        `Hi ${user.firstName}, the password for your account was just changed. If you did not do this, please contact us right away.`,
                    ).then(() =>
                        res.status(200).send({
                            message: 'Password reset successfully',
                        }),
                    );
                } else {
                    res.status(404).send({
                        message: 'User not found',
                    });
                }
            })
            .catch((error) => errorHandler(error, req, res));
    }
};

const clientUrl = () => (process.env.CLIENT_URL || '').replace(/\/+$/, '');

module.exports.googleLogin = (req, res) => {
    if (!clientUrl()) {
        return res.redirect('../success');
    }

    const profile = req.user;
    const email = profile.emails?.[0]?.value;

    if (!email) {
        return res.redirect(`${clientUrl()}/login?google=failed`);
    }

    return User.findOne({ email })
        .then((user) => {
            if (user) {
                return user;
            }

            return new User({
                firstName: profile.name?.givenName || profile.displayName || 'Google',
                lastName: profile.name?.familyName || 'User',
                email,
                mobileNo: '00000000000',
                password: bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10),
            }).save();
        })
        .then((user) =>
            res.redirect(`${clientUrl()}/login/google#token=${auth.createAccessToken(user)}`),
        )
        .catch((error) => {
            console.log(`Google login failed: ${error.message}`);
            res.redirect(`${clientUrl()}/login?google=failed`);
        });
};

module.exports.googleFailed = (req, res) => {
    if (clientUrl()) {
        return res.redirect(`${clientUrl()}/login?google=failed`);
    }

    console.log('User is not authenticated');
    res.send('Failed');
};
