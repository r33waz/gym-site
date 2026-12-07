import { UserStatus } from '../../../constant/enum/common.enum';

export interface UserFilter {
  search?: string;
  status?: UserStatus;
  page: number;
  limit: number;
}

export interface IUserListItem {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  phoneNumber: string | null;
  createdAt: Date;
  email: string | null;
  status: string | null;
  isEmailVerified: boolean | null;
  isPhoneVerified: boolean | null;
}