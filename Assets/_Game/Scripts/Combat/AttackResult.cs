namespace CindarsHope.Combat
{
    public class AttackResult
    {
        public float RecoverySeconds { get; private set; }
        public bool Success { get; private set; }
        public string ErrorCode { get; private set; }
        public string Message { get; private set; }

        private AttackResult() { }

        public static AttackResult CreateSuccess(float recoverySeconds = 0f)
        {
            return new AttackResult { Success = true, RecoverySeconds = recoverySeconds };
        }

        public static AttackResult CreateError(string errorCode, string message = null)
        {
            return new AttackResult { Success = false, ErrorCode = errorCode, Message = message };
        }
    }
}
