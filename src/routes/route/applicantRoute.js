import express from 'express';
import {
  addApplicant,
  viewAllApplicant,
  viewApplicant,
  updateApplicant,
  deleteApplicant,
  updateStatus,
  uploadResumeAndCreateApplicant,
  deleteManyApplicants,
  getResumeAndCsvApplicants,
  exportApplicantCsv,
  importApplicantCsv,
  downloadSampleApplicantImport,
  checkApplicantExists,
  updateManyApplicant,
  viewImportedApplicantById,
  updateImportedApplicant,
  deleteImportedApplicant,
  deleteManyImportedApplicants,
  hardDeleteImportedApplicant,
  updateStatusImportApplicant,
  activeApplicant,
  inActiveApplicant,
  saveUserFilter,
  getUserFilter,
} from '../../controller/applicantController.js';
import {
  applicantValidation,
  updateApplicantValidation,
  updateManyApplicantsValidation,
  saveUserFilterValidation,
  getUserFilterValidation,
} from '../../validations/applicantValidation.js';
import { validator } from '../../helpers/validator.js';
import { authorization, verifyRoles } from '../../helpers/userMiddleware.js';
import { uploadAttachments } from '../../helpers/multer.js';
import { Enum } from '../../utils/enum.js';
import { Message } from '../../utils/constant/message.js';
import { StatusCodes } from 'http-status-codes';

const denyApplicantAccess = (res) =>
  res.status(StatusCodes.FORBIDDEN).json({
    success: false,
    statusCode: StatusCodes.FORBIDDEN,
    message: `${Message.ACCESS_DENIED} you do not have permission to access this resource.`,
  });

// Full applicant edits stay admin-only. Favorite toggles are available to
// every role that can open the applicants list.
const verifyApplicantUpdateAccess = (req, res, next) => {
  const role = req.user?.role;
  const canViewApplicants = [Enum.ADMIN, Enum.HR, Enum.VENDOR, Enum.CLIENT];

  if (!role || !canViewApplicants.includes(role)) {
    return denyApplicantAccess(res);
  }

  if (role === Enum.ADMIN) {
    return next();
  }

  const fields = Object.keys(req.body || {});
  const favoriteOnly =
    fields.length > 0 && fields.every((field) => field === 'isFavorite');

  if (!favoriteOnly) {
    return denyApplicantAccess(res);
  }

  return next();
};

const router = express.Router();

router.post(
  '/addApplicant',
  authorization,
  validator.body(applicantValidation),
  verifyRoles([Enum.ADMIN, Enum.HR]),
  addApplicant
);

//same applicant route for Qr without auth
router.post(
  '/applicant-add-qr-code',
  uploadAttachments,
  validator.body(applicantValidation),
  addApplicant
);
router.put(
  '/applicant-edit-qr-code/:id',
  uploadAttachments,
  validator.body(updateApplicantValidation),
  updateApplicant
);

router.get(
  '/viewAllApplicant',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.VENDOR, Enum.CLIENT, Enum.HR]),
  viewAllApplicant
);

router.post(
  '/userFilter',
  validator.body(saveUserFilterValidation),
  saveUserFilter
);
router.get(
  '/userFilter/:userId',
  validator.params(getUserFilterValidation),
  getUserFilter
);

router.get(
  '/viewApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.VENDOR, Enum.CLIENT, Enum.HR]),
  viewApplicant
);
router.get(
  '/viewResumeAndCsvApplicant',
  authorization,
  getResumeAndCsvApplicants
);
router.put(
  '/updateApplicant/:id',
  authorization,
  verifyApplicantUpdateAccess,
  validator.body(updateApplicantValidation),
  updateApplicant
);

router.put(
  '/updateManyApplicant',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  validator.body(updateManyApplicantsValidation),
  updateManyApplicant
);
router.get(
  '/viewImportedApplicantById/:id',
  authorization,
  viewImportedApplicantById
);
router.put(
  '/updateImportedApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  validator.body(updateApplicantValidation),
  updateImportedApplicant
);
router.delete(
  '/deleteImportedApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  deleteImportedApplicant
);
router.delete(
  '/deleteManyImportedApplicants',
  authorization,
  verifyRoles(Enum.ADMIN),
  deleteManyImportedApplicants
);
router.delete(
  '/hardDeleteImportedApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  hardDeleteImportedApplicant
);

router.put(
  '/update/importApplicantstatus/:id',
  authorization,
  verifyRoles(Enum.ADMIN),
  validator.body(updateApplicantValidation),
  updateStatusImportApplicant
);

router.put(
  '/update/status/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  updateStatus
);
router.delete(
  '/deleteApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  deleteApplicant
);

router.post(
  '/upload-resume',
  authorization,
  validator.body(updateApplicantValidation),
  uploadResumeAndCreateApplicant
);

// import export applicant
router.get(
  '/downloadSampleApplicantImport',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  downloadSampleApplicantImport
);
router.post(
  '/exportCsv',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  exportApplicantCsv
);
router.post(
  '/importCsv',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  importApplicantCsv
);
router.delete(
  '/deleteManyApplicants',
  authorization,
  verifyRoles(Enum.ADMIN),
  deleteManyApplicants
);

// validate to phone , whatsapp and email
router.get('/checkApplicant', checkApplicantExists);

// Active - InActive
router.patch(
  '/activateApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  activeApplicant
);
router.patch(
  '/inactivateApplicant/:id',
  authorization,
  verifyRoles([Enum.ADMIN, Enum.HR]),
  inActiveApplicant
);

export default router;
