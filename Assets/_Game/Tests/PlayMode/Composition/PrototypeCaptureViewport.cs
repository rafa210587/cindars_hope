#if UNITY_EDITOR
using System;
using NUnit.Framework.Interfaces;
using UnityEngine.TestRunner;

[assembly: TestRunCallback(typeof(CindarsHope.Tests.PlayMode.Composition.PrototypeCaptureViewport))]

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class PrototypeCaptureViewport : ITestRunCallback
    {
        private CharacterSheetPlayModeTests.PortraitGameView _desktop;
        public void RunStarted(ITest tests)
        {
            if(Environment.GetEnvironmentVariable("VAALARA_COMPARE_VIEWPORT")=="1280x800")
                _desktop=new CharacterSheetPlayModeTests.PortraitGameView(1280,800);
        }
        public void RunFinished(ITestResult result) => _desktop?.Dispose();
        public void TestStarted(ITest test) {}
        public void TestFinished(ITestResult result) {}
    }
}
#endif
