
import axios from "axios";

type User = {
  id: string | number;
  name: string;
  email: string;
};

type LoginResponse = {
  message: string;
  token: string;
  user: User;
};

type RegisterResponse = {
  message: string;
  user: User;
};

type LoginInput = {
  email: string;
  password: string;
};

type RegisterInput = LoginInput & {
  name: string;
};

const API_URL = "http://localhost:5000/api/auth";

export const registerUser = async (
  data: RegisterInput
): Promise<RegisterResponse> => {
  const response = await axios.post<RegisterResponse>(
    `${API_URL}/register`,
    data
  );

  return response.data;
};

export const loginUser = async (
  data: LoginInput
): Promise<LoginResponse> => {
  const response = await axios.post<LoginResponse>(
    `${API_URL}/login`,
    data
  );

  return response.data;
};
