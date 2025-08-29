/**
 * Web3Auth 사용자 식별 유틸리티
 * 
 * Web3Auth는 verifier + verifierId 조합으로 사용자를 고유하게 식별합니다.
 * 이 조합이 동일하면 같은 사용자로 간주해야 합니다.
 */

interface Web3AuthUser {
  email?: string;
  verifier?: string;
  verifierId?: string;
  name?: string;
  profileImage?: string;
}

/**
 * Web3Auth 사용자 정보에서 고유한 사용자 식별자를 생성합니다.
 * 
 * @param user Web3Auth getUserInfo()로 받은 사용자 정보
 * @returns 고유한 사용자 식별자
 */
export function generateUserIdentifier(user: Web3AuthUser): string {
  // verifier와 verifierId가 있는 경우, 이를 조합하여 고유 ID 생성
  if (user.verifier && user.verifierId) {
    return `${user.verifier}:${user.verifierId}`;
  }
  
  // fallback: 이메일이 있는 경우 이메일 사용
  if (user.email) {
    return `email:${user.email}`;
  }
  
  // 최후의 fallback (이 경우는 거의 발생하지 않아야 함)
  console.warn('⚠️ No reliable identifier found for user, using timestamp-based ID');
  return `fallback:${Date.now()}`;
}

/**
 * 사용자 식별자로부터 검색 가능한 쿼리 조건들을 생성합니다.
 * 기존 사용자를 찾기 위해 여러 조건으로 검색할 때 사용합니다.
 * 
 * @param user Web3Auth 사용자 정보
 * @returns 검색에 사용할 수 있는 조건들
 */
export function generateSearchConditions(user: Web3AuthUser) {
  const conditions = [];
  
  // 주요 식별자
  const primaryId = generateUserIdentifier(user);
  conditions.push({ web3auth_user_id: primaryId });
  
  // verifier + verifierId 조합으로 검색
  if (user.verifier && user.verifierId) {
    conditions.push({
      verifier: user.verifier,
      verifier_id: user.verifierId
    });
  }
  
  // 이메일로 검색 (기존 데이터와의 호환성을 위해)
  if (user.email) {
    conditions.push({ email: user.email });
    conditions.push({ web3auth_user_id: user.email }); // 기존 로직 호환성
  }
  
  return conditions;
}

/**
 * 로그인 방식별 표시 이름을 생성합니다.
 */
export function getLoginMethodDisplayName(verifier?: string): string {
  switch (verifier) {
    case 'google':
      return '구글';
    case 'apple':
      return '애플';
    case 'sms_passwordless':
      return '전화번호';
    case 'email_passwordless':
      return '이메일';
    case 'facebook':
      return '페이스북';
    case 'twitter':
      return '트위터';
    default:
      return verifier || '알 수 없음';
  }
}

/**
 * 디버그용: 사용자 식별 정보 로깅
 */
export function logUserIdentification(user: Web3AuthUser, action: string = 'identify') {
  const identifier = generateUserIdentifier(user);
  console.log(`🔍 User ${action}:`, {
    identifier,
    verifier: user.verifier,
    verifierId: user.verifierId ? `${user.verifierId.substring(0, 10)}...` : undefined,
    email: user.email,
    name: user.name
  });
  return identifier;
}