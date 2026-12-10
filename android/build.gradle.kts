allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

val newBuildDir: Directory =
    rootProject.layout.buildDirectory
        .dir("../../build")
        .get()
rootProject.layout.buildDirectory.value(newBuildDir)

subprojects {
    val newSubprojectBuildDir: Directory = newBuildDir.dir(project.name)
    project.layout.buildDirectory.value(newSubprojectBuildDir)
}

subprojects {
    plugins.withId("com.android.library") {
        val androidExt = extensions.findByName("android")
        if (androidExt != null) {
            val registry = groovy.lang.GroovySystem.getMetaClassRegistry()
            val currentMc = registry.getMetaClass(androidExt.javaClass)
            val orig = currentMc.getMetaMethod("getDefaultProguardFile", arrayOf<Class<*>>(String::class.java))
            val emc = groovy.lang.ExpandoMetaClass(androidExt.javaClass, false, true)
            emc.setProperty(
                "getDefaultProguardFile",
                object : groovy.lang.Closure<Any>(androidExt, androidExt) {
                    fun doCall(name: String?): Any? {
                        val fixed = if (name == "proguard-android.txt") "proguard-android-optimize.txt" else (name ?: "proguard-android-optimize.txt")
                        return orig.invoke(androidExt, arrayOf<Any?>(fixed))
                    }
                }
            )
            emc.initialize()
            registry.setMetaClass(androidExt.javaClass, emc)
        }
    }

    plugins.withId("org.jetbrains.kotlin.android") {
        tasks.matching { it.javaClass.name.contains("KotlinCompile") }.configureEach {
            try {
                val setter = this.javaClass.getMethod("setIncremental", Boolean::class.javaPrimitiveType)
                setter.invoke(this, false)
            } catch (_: Exception) {
            }
        }
    }
}

subprojects {
    project.evaluationDependsOn(":app")
}

tasks.register<Delete>("clean") {
    delete(rootProject.layout.buildDirectory)
}