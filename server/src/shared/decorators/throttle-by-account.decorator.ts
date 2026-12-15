import { SetMetadata } from '@nestjs/common';

export const ThrottleByAccount = (feild: string) => {
  const throttleAccoundFeild = process.env.THROTTLE_ACCOUNT_FIELD || 'throttleAccountField';
  SetMetadata('throttleAccountField', throttleAccoundFeild);
};
