// middleware/validate.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — REQUEST VALIDATION (Joi)                 ║
// ╚══════════════════════════════════════════════════════════════╝

const Joi = require('joi');

/**
 * Creates a validation middleware from a Joi schema.
 * Usage: router.post('/classes', validate(classSchema), handler)
 */
function validate(schema, target = 'body') {
  return (req, res, next) => {
    const data    = req[target];
    const options = { abortEarly: false, stripUnknown: true };
    const { error, value } = schema.validate(data, options);

    if (error) {
      const messages = error.details.map(d => d.message);
      return res.status(422).json({ error: 'Validation failed', details: messages });
    }

    req[target] = value;
    next();
  };
}

// ── Shared schemas ────────────────────────────────────────────

const schemas = {
  // Auth (self-registration never permits self-assigning 'admin')
  emailSignIn: Joi.object({
    email:    Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role:     Joi.string().valid('student', 'teacher').default('student'),
  }),

  // User profile upsert
  userProfile: Joi.object({
    displayName: Joi.string().max(80).optional(),
    photoURL:    Joi.string().uri({ scheme: ['http', 'https'] }).allow('', null).optional(),
    timezone:    Joi.string().max(50).optional(),
    language:    Joi.string().valid('en', 'ar').optional(),
  }),

  // Teacher profile
  teacherProfile: Joi.object({
    name:      Joi.string().max(80).optional(),
    spec:      Joi.string().max(120).optional(),
    bio:       Joi.string().max(600).optional(),
    rate:      Joi.string().max(20).optional(),
    languages: Joi.array().items(Joi.string()).optional(),
    badges:    Joi.array().items(Joi.string()).optional(),
  }),

  // Availability slots
  availability: Joi.object({
    slots: Joi.array().items(
      Joi.object({
        day:   Joi.string().required(),
        time:  Joi.string().required(),
        ampm:  Joi.string().valid('AM', 'PM').required(),
        label: Joi.string().optional(),
      })
    ).required(),
  }),

  // Book a class
  bookClass: Joi.object({
    teacherId:   Joi.string().required(),
    teacherName: Joi.string().max(80).required(),
    title:       Joi.string().max(120).required(),
    time:        Joi.string().required(),
    ampm:        Joi.string().valid('AM', 'PM').required(),
    statusText:  Joi.string().max(60).optional(),
  }),

  // Update class status (teacher)
  classStatus: Joi.object({
    status:      Joi.string().valid('today','soon','scheduled','completed','cancelled').required(),
    statusText:  Joi.string().max(60).optional(),
    teacherNotes:Joi.string().max(400).allow('').optional(),
  }),

  // Write a review
  review: Joi.object({
    teacherId: Joi.string().required(),
    classId:   Joi.string().required(),
    rating:    Joi.number().integer().min(1).max(5).required(),
    comment:   Joi.string().max(800).allow('').optional(),
  }),

  // Send a chat message
  chatMessage: Joi.object({
    text: Joi.string().max(2000).required(),
  }),
};

module.exports = { validate, schemas };
