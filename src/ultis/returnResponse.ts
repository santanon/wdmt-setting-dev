export const clientResponse = (
  status: 200 | 201 | 500 | 400,
  message: string,
  response: any
) => {
  return {
    status: status,
    message: message,
    response: response,
  };
};
