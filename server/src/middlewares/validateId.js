// id trong đường dẫn phải là số nguyên dương → lưu sẵn req.id (kiểu số)
export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res
      .status(400)
      .json({ message: "id phải là số nguyên dương" });
  }
  req.id = id;
  next();
}
